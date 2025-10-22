from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
from statsmodels.tsa.arima.model import ARIMA
import warnings
import os

warnings.filterwarnings('ignore')

app = Flask(__name__)
CORS(app)

# Load prices
data_dir = os.path.join(os.path.dirname(__file__), 'data')
prices = pd.read_csv(os.path.join(data_dir,'crop_prices.csv'), parse_dates=['Arrival_Date'], dayfirst=True)
prices.columns = prices.columns.str.strip()
prices['Commodity'] = prices['Commodity'].str.strip().str.lower()
prices['District'] = prices['District'].str.strip().str.lower()

# Default prices if no data
DEFAULT_PRICES = {'rice':2000,'wheat':2200,'sugarcane':300,'cotton':5500,'maize':1800,
                  'soybean':3500,'chickpea':4500,'jowar':2500,'bajra':2000,'groundnut':5000,
                  'onion':2000,'tomato':1500,'grapes':4000,'banana':1000,'mango':3000,'orange':2500,
                  'turmeric':7000,'coconut':2500}

@app.route('/forecast', methods=['POST'])
def forecast():
    try:
        data = request.json
        crop = data.get('crop','').lower()
        district = data.get('district','').lower()
        periods = data.get('periods',12)
        
        if not crop:
            return jsonify({'forecast':[2000.0]*periods})
        
        df = prices[(prices['Commodity']==crop)&(prices['District']==district)]
        
        # If no district-specific data, take any available for crop
        if df.empty:
            df = prices[prices['Commodity']==crop]
        
        if df.empty:
            return jsonify({'forecast':[float(DEFAULT_PRICES.get(crop,2000))]*periods})
        
        df = df[['Arrival_Date','Modal_Price']].set_index('Arrival_Date').sort_index()
        df = df.groupby(df.index).mean()  # average if multiple entries per date
        y = df['Modal_Price']
        
        if len(y)<6:
            return jsonify({'forecast':[float(y.mean())]*periods})
        
        try:
            model = ARIMA(y, order=(1,1,1))
            model_fit = model.fit()
            pred = model_fit.forecast(steps=periods)
            pred = [max(float(p),100) for p in pred]
            return jsonify({'forecast':pred})
        except:
            mean_price = float(y.tail(6).mean())
            return jsonify({'forecast':[mean_price]*periods})
        
    except:
        return jsonify({'forecast':[2000.0]*12})

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status':'healthy','service':'price-forecast'})

if __name__=='__main__':
    app.run(host='0.0.0.0',port=5001,debug=True)
