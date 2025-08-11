import React, { useState } from 'react';
import { Vehicle } from '../models/Vehicle';

interface AddEditVehicleProps {
  onCancel: () => void;
  initialVehicle?: Vehicle;
}

const AddEditVehicle: React.FC<AddEditVehicleProps> = ({ onCancel, initialVehicle }) => {
  const [brand, setBrand] = useState(initialVehicle?.brand || '');
  const [model, setModel] = useState(initialVehicle?.model || '');
  const [year, setYear] = useState(initialVehicle?.year || 0);
  const [mileage, setMileage] = useState(initialVehicle?.mileage?.toString() || '');
  const [licensePlate, setLicensePlate] = useState(initialVehicle?.licensePlate || '');
  const [lastServiceDate, setLastServiceDate] = useState(initialVehicle?.lastServiceDate || '');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!brand || !model || !year || !mileage || !licensePlate) {
      setError('Please fill all fields');
      return;
    }

    try {
      const payload = {
        brand,
        model,
        productionYear: year,
        licensePlate: licensePlate,
        mileage: parseInt(mileage),
        lastServiceDate: lastServiceDate || null
      };

      const url = initialVehicle
        ? `${import.meta.env.VITE_API_BASE_URL}/api/vehicles/${initialVehicle.id}`
        : `${import.meta.env.VITE_API_BASE_URL}/api/vehicles`;

      const method = initialVehicle ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Error saving vehicle');
      } else {
        setMessage(data.message || 'Success');
        onCancel();
      }
    } catch (err) {
      console.error(err);
      setError('Server error');
    }
  };

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <h2>{initialVehicle ? 'Edit Vehicle' : 'Add Vehicle'}</h2>
        {error && <div className="error-text">{error}</div>}
        {message && <div className="success-text">{message}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Brand:</label>
            <input value={brand} onChange={(e) => setBrand(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Model:</label>
            <input value={model} onChange={(e) => setModel(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Year:</label>
            <input type="number" value={year} onChange={(e) => setYear(e.target.value === '' ? 0 : Number(e.target.value))} required />
          </div>
          <div className="form-group">
            <label>License Plate:</label>
            <input value={licensePlate} onChange={(e) => setLicensePlate(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Mileage:</label>
            <input type="number" value={mileage} onChange={(e) => setMileage(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Last Service Date:</label>
            <input type="datetime-local" value={lastServiceDate} onChange={(e) => setLastServiceDate(e.target.value)} />
          </div>
          <div className="button-group">
            <button type="submit">Save</button>
            <button type="button" onClick={onCancel}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddEditVehicle;