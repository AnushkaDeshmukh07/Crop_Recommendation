# Crop Recommendation System

## Setup
1. **Backend**:
   - Navigate to `backend/module_a` and `backend/module_b`.
   - Install dependencies: `pip install -r requirements.txt`.
   - Run: `python app_a.py` (port 5000) and `python app_b.py` (port 5001).
2. **Frontend**:
   - Navigate to `frontend`.
   - Install: `npm install`.
   - Run: `npm start` (port 3000).
3. **Datasets**:
   - Place CSVs in `backend/module_a/data` and `backend/module_b/data`.
4. **Test**:
   - Open http://localhost:3000.
   - Input: pincode (e.g., 504273), temperature (e.g., 21), humidity (e.g., 80), pH (e.g., 7), rainfall (e.g., 200).

## Integration
- APIs: `/recommend` (Module A), `/forecast` (Module B).
- Extend frontend by importing components into your React project.
- Use Docker: `docker-compose up`.