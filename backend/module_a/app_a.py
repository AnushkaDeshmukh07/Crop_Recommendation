from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import requests
import os

app = Flask(__name__)
CORS(app)

# Load CSV data
data_dir = os.path.join(os.path.dirname(__file__), 'data')
pincode = pd.read_csv(os.path.join(data_dir, 'pincode.csv'))
soil_crop_mapping = pd.read_csv(os.path.join(data_dir, 'soil_crop_mapping.csv'))
yields = pd.read_csv(os.path.join(data_dir, 'yields.csv'))

# Clean columns
for df in [pincode, soil_crop_mapping, yields]:
    df.columns = df.columns.str.strip()

# Convert district and crop names to lowercase for consistency
if 'District' in soil_crop_mapping.columns:
    soil_crop_mapping['District'] = soil_crop_mapping['District'].str.strip().str.lower()

if 'crop' in yields.columns:
    yields['crop'] = yields['crop'].str.strip().str.lower()

# Default soil_crop mapping if CSV not found
if soil_crop_mapping.empty:
    soil_crop_mapping = pd.DataFrame({
        'District': ['ahmednagar','pune','nashik','solapur','satara'],
        'Suitable_Crops': [
            'sugarcane,onion,wheat,soybean,cotton,jowar',
            'rice,maize,groundnut,sugarcane,wheat',
            'grapes,onion,tomato,wheat,cotton',
            'cotton,jowar,bajra,sunflower,groundnut',
            'sugarcane,rice,wheat,maize,turmeric'
        ]
    })

def get_district_from_pin(pin):
    try:
        match = pincode[pincode['pincode']==int(pin)]
        if not match.empty:
            return match.iloc[0]['district'].strip().lower()
        return 'ahmednagar'
    except:
        return 'ahmednagar'

def get_suitable_crops(district):
    match = soil_crop_mapping[soil_crop_mapping['District']==district]
    if not match.empty:
        crops = match.iloc[0]['Suitable_Crops'].split(',')
        return [c.strip().lower() for c in crops]
    return ['sugarcane','wheat','cotton','maize','onion']

def get_expected_yield(crop):
    match = yields[yields['crop']==crop]
    if not match.empty:
        return match.iloc[0]['average_yield_kg_ha']
    default_yields = {'rice':2800,'wheat':2700,'sugarcane':70000,'cotton':1500,
                      'maize':2664,'soybean':1200,'chickpea':750,'jowar':1500,
                      'bajra':1200,'groundnut':1800,'onion':25000,'tomato':30000,
                      'grapes':26500,'banana':55000,'mango':13500,'orange':10000}
    return default_yields.get(crop,2000)

def get_cost_per_crop(crop):
    cost_per_ha = {'rice':40000,'wheat':35000,'sugarcane':80000,'cotton':45000,
                   'maize':30000,'soybean':25000,'chickpea':20000,'jowar':18000,
                   'bajra':15000,'groundnut':35000,'onion':60000,'tomato':70000,
                   'grapes':150000,'banana':120000,'mango':80000,'orange':100000}
    return cost_per_ha.get(crop,30000)

@app.route('/recommend', methods=['POST'])
def recommend():
    data = request.json
    pin = data.get('pincode')
    if not pin:
        return jsonify({'error':'Pincode required'}),400
    
    district = get_district_from_pin(pin)
    suitable_crops = get_suitable_crops(district)
    
    crop_profits = {}
    for crop in suitable_crops:
        # Call forecast service
        try:
            resp = requests.post('http://localhost:5001/forecast', json={'crop': crop, 'district': district, 'periods':12}, timeout=5)
            if resp.status_code==200:
                forecast_prices = resp.json().get('forecast',[])
                avg_price = sum(forecast_prices)/len(forecast_prices)
            else:
                avg_price = 1500
        except:
            avg_price = 1500
        
        expected_yield = get_expected_yield(crop)
        cost = get_cost_per_crop(crop)
        revenue = (expected_yield * avg_price)/100
        profit = revenue - cost
        crop_profits[crop] = profit
    
    best_crop = max(crop_profits, key=crop_profits.get)
    
    return jsonify({
        'district': district.title(),
        'recommended_crop': best_crop,
        'projected_profit': round(crop_profits[best_crop],2),
        'all_profits': {k:round(v,2) for k,v in crop_profits.items()},
        'possible_crops': suitable_crops
    })

if __name__=='__main__':
    app.run(host='0.0.0.0',port=5000,debug=True)
