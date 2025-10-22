// InputForm.js
import React, { useState } from 'react';

const InputForm = ({ onSubmit }) => {
  const [pincode, setPincode] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    // Validate pincode
    if (!pincode || pincode.length !== 6) {
      setError('Please enter a valid 6-digit pincode');
      return;
    }

    onSubmit({ pincode: pincode });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-light p-4 rounded shadow">
      <div className="mb-3">
        <label className="form-label fw-bold">Enter Your Pincode</label>
        <input
          type="text"
          className={`form-control ${error ? 'is-invalid' : ''}`}
          value={pincode}
          onChange={(e) => {
            const value = e.target.value.replace(/\D/g, ''); // Only allow digits
            if (value.length <= 6) {
              setPincode(value);
              setError('');
            }
          }}
          placeholder="e.g., 414001"
          maxLength="6"
          required
        />
        {error && <div className="invalid-feedback">{error}</div>}
        <small className="form-text text-muted">
          Enter your 6-digit postal code to get crop recommendations
        </small>
      </div>
      <button type="submit" className="btn btn-success w-100">
        <i className="bi bi-search me-2"></i>
        Get Recommendation
      </button>
    </form>
  );
};

export default InputForm;