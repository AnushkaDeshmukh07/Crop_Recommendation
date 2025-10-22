// src/App.js
import React, { useState } from 'react';
import axios from 'axios';
import InputForm from './components/InputForm';
import ResultDisplay from './components/ResultDisplay';
import './App.css';

function App() {
  const [result, setResult] = useState(null);
  const [forecastData, setForecastData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async ({ pincode }) => {
    setError('');
    setResult(null);
    setForecastData(null);
    setLoading(true);

    try {
      // Send only pincode, backend calculates other params
      const recRes = await axios.post(
        'http://127.0.0.1:5000/recommend',
        { pincode },
        { 
          headers: { 'Content-Type': 'application/json' },
          timeout: 30000 // 30 second timeout
        }
      );
      
      console.log('Recommendation response:', recRes.data); // Debug log
      setResult(recRes.data);

      // Fetch forecast for the recommended crop
      if (recRes.data.recommended_crop && recRes.data.district) {
        try {
          const forecastRes = await axios.post(
            'http://127.0.0.1:5001/forecast',
            {
              crop: recRes.data.recommended_crop,
              district: recRes.data.district,
              periods: 12
            },
            { 
              headers: { 'Content-Type': 'application/json' },
              timeout: 30000
            }
          );
          
          console.log('Forecast response:', forecastRes.data); // Debug log
          setForecastData(forecastRes.data.forecast);
        } catch (forecastErr) {
          console.warn('Forecast fetch failed, using defaults:', forecastErr.message);
          // Set default forecast data if forecasting fails
          setForecastData(Array(12).fill(1000));
        }
      }

    } catch (err) {
      console.error('Full error:', err); // Show full error in console
      
      if (err.response) {
        // Server responded with error
        setError(`Server Error: ${err.response.data.error || err.response.statusText}`);
      } else if (err.request) {
        // Request made but no response
        setError('Network Error: Unable to connect to server. Please ensure both Flask servers are running.');
      } else {
        // Something else happened
        setError('Error: ' + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5">
      <h1 className="text-center mb-4 text-success">
        <i className="bi bi-leaf me-2"></i>
        Crop Recommendation System
      </h1>
      
      <div className="row justify-content-center">
        <div className="col-md-6">
          <InputForm onSubmit={handleSubmit} disabled={loading} />
        </div>
      </div>

      {loading && (
        <div className="text-center mt-4">
          <div className="spinner-border text-success" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2 text-muted">Analyzing soil and weather data...</p>
        </div>
      )}

      {error && (
        <div className="alert alert-danger mt-4 shadow-sm" role="alert">
          <i className="bi bi-exclamation-triangle me-2"></i>
          <strong>Error:</strong> {error}
        </div>
      )}

      {!loading && (result || forecastData) && (
        <ResultDisplay result={result} forecastData={forecastData} />
      )}
    </div>
  );
}

export default App;