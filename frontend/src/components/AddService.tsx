import React, { useState } from 'react';
import { ServiceType, SERVICE_TYPES } from '../models/ServiceType';
import { ServiceEntry } from '../models/ServiceEntry';
import { Vehicle } from '@/models/Vehicle';

interface AddServiceProps {
  vehicle: Vehicle;
  onCancel: () => void;
}

const AddService: React.FC<AddServiceProps> = ({ vehicle, onCancel }) => {
  const [serviceType, setServiceType] = useState<ServiceType>(SERVICE_TYPES[0]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [mileage, setMileage] = useState(vehicle.mileage.toString());
  const [notes, setNotes] = useState('');
  const [cost, setCost] = useState(0);
  const [laborCost, setLaborCost] = useState(0);
  const [partsUsed, setPartsUsed] = useState('');
  const [emailNotification, setEmailNotification] = useState(false);
  const [email, setEmail] = useState(localStorage.getItem('userEmail') || '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const storedUserStr = localStorage.getItem('user');
    const storedUser = storedUserStr ? JSON.parse(storedUserStr) : null;
    const token = localStorage.getItem('token');

    if (!storedUser || !token) {
      alert('You are not logged in.');
      return;
    }

    const mechanicId = storedUser.role === 'Mechanic' ? storedUser.id : null;

    const body = {
      vehicleId: vehicle.id,
      mechanicId,
      serviceType: serviceType.displayName,
      date,
      mileage: parseInt(mileage, 10),
      notes,
      cost: cost,
      laborCost: laborCost,
      partsUsed
    };

    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/services`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(body)
      });

      if (!res.ok) {
        const errMsg = await res.json();
        throw new Error(errMsg.message || 'Failed to add service');
      }

      alert('Service added successfully');
      onCancel();
    } catch (err) {
      console.error(err);
      alert('Error adding service: ' + (err as Error).message);
    }

    if (emailNotification && email) {
      localStorage.setItem('userEmail', email);
      const dueDate = new Date(date);
      dueDate.setMonth(dueDate.getMonth() + serviceType.monthsInterval);
      console.log(`Notification would be sent to ${email} when service is due on ${dueDate.toLocaleDateString()}`);
    }
  };

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <h2>Add Service for {vehicle.brand} {vehicle.model}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Service Type:</label>
            <select
              value={serviceType.displayName}
              onChange={(e) => {
                const selected = SERVICE_TYPES.find(t => t.displayName === e.target.value);
                if (selected) setServiceType(selected);
              }}
              required
            >
              {SERVICE_TYPES.map((type) => (
                <option key={type.displayName} value={type.displayName}>
                  {type.displayName} ({type.monthsInterval} months/{type.milesInterval.toLocaleString()} miles)
                </option>
              ))}
            </select>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Date:</label>
              <input 
                type="date" 
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
            
            <div className="form-group">
              <label>Mileage:</label>
              <input
                type="number"
                value={mileage}
                onChange={(e) => setMileage(e.target.value)}
                required
                min="0"
              />
            </div>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Parts Cost ($):</label>
              <input
                type="number"
                value={cost}
                onChange={(e) => setCost(e.target.value === '' ? 0 : Number(e.target.value))}
                min="0"
                step="0.01"
              />
            </div>
            
            <div className="form-group">
              <label>Labor Cost ($):</label>
              <input
                type="number"
                value={laborCost}
                onChange={(e) => setLaborCost(e.target.value === '' ? 0 : Number(e.target.value))}
                min="0"
                step="0.01"
              />
            </div>
          </div>
          
          <div className="form-group">
            <label>Parts Used:</label>
            <input
              type="text"
              value={partsUsed}
              onChange={(e) => setPartsUsed(e.target.value)}
              placeholder="List parts separated by commas"
            />
          </div>
          
          <div className="form-group">
            <label>Notes:</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any additional notes about the service..."
            />
          </div>
          
          <div className="form-group notification-group">
            <label>
              <input
                type="checkbox"
                checked={emailNotification}
                onChange={(e) => setEmailNotification(e.target.checked)}
              />
              Send me email reminders when this service is due
            </label>
            
            {emailNotification && (
              <div className="form-group">
                <label>Email Address:</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required={emailNotification}
                  placeholder="your@email.com"
                />
              </div>
            )}
          </div>
          
          <div className="button-group">
            <button type="submit" className="save-button">Save Service</button>
            <button type="button" onClick={onCancel} className="cancel-button">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddService;