// ResultDisplay.js
import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const ResultDisplay = ({ result, forecastData }) => {
  const chartData = {
    labels: Array.from({ length: 12 }, (_, i) => `Month ${i + 1}`),
    datasets: [
      {
        label: 'Predicted Price (₹/quintal)',
        data: forecastData || [],
        borderColor: '#198754',
        backgroundColor: 'rgba(25, 135, 84, 0.2)',
        tension: 0.3,
        fill: true,
        pointRadius: 4,
        pointHoverRadius: 6
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          font: {
            size: 14
          }
        }
      },
      title: {
        display: true,
        text: 'Price Forecast for Next 12 Months',
        font: {
          size: 16
        }
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            return `Price: ₹${context.parsed.y.toFixed(2)}/quintal`;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: false,
        ticks: {
          callback: function(value) {
            return '₹' + value.toFixed(0);
          }
        }
      }
    }
  };

  return (
    <div className="mt-5">
      {result && (
        <div className="row">
          <div className="col-md-8 mx-auto">
            <div className="card shadow-lg border-0">
              <div className="card-header bg-success text-white">
                <h3 className="mb-0">
                  <i className="bi bi-check-circle me-2"></i>
                  Recommendation Results
                </h3>
              </div>
              <div className="card-body">
                <div className="row mb-4">
                  <div className="col-md-6">
                    <div className="bg-light p-3 rounded">
                      <h5 className="text-success mb-2">Recommended Crop</h5>
                      <h2 className="text-capitalize mb-0">{result.recommended_crop}</h2>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="bg-light p-3 rounded">
                      <h5 className="text-success mb-2">Projected Profit</h5>
                      <h2 className="mb-0">₹{result.projected_profit.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</h2>
                      <small className="text-muted">per hectare</small>
                    </div>
                  </div>
                </div>

                <div className="mb-4">
                  <p className="mb-2">
                    <strong><i className="bi bi-geo-alt me-2"></i>District:</strong>
                    <span className="ms-2 badge bg-secondary">{result.district}</span>
                  </p>
                </div>

                <div className="mb-3">
                  <h5 className="text-success mb-3">
                    <i className="bi bi-list-check me-2"></i>
                    Other Suitable Crops
                  </h5>
                  <div className="row">
                    {result.possible_crops && result.possible_crops.map((crop, i) => (
                      <div key={i} className="col-md-6 mb-2">
                        <div className="d-flex align-items-center p-2 bg-light rounded">
                          <span className="badge bg-success me-2">{i + 1}</span>
                          <span className="text-capitalize">{crop}</span>
                          {result.all_profits && result.all_profits[crop] && (
                            <span className="ms-auto text-muted small">
                              ₹{result.all_profits[crop].toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {result.all_profits && (
                  <div className="alert alert-info mt-3">
                    <small>
                      <i className="bi bi-info-circle me-2"></i>
                      Profits are calculated based on average yield, predicted prices, and standard cultivation costs.
                    </small>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {forecastData && forecastData.length > 0 && (
        <div className="row mt-4">
          <div className="col-md-10 mx-auto">
            <div className="card shadow border-0">
              <div className="card-body p-4">
                <Line data={chartData} options={chartOptions} />
                <div className="mt-3 text-center">
                  <small className="text-muted">
                    Average predicted price: ₹
                    {(forecastData.reduce((a, b) => a + b, 0) / forecastData.length).toFixed(2)}
                    /quintal
                  </small>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResultDisplay;