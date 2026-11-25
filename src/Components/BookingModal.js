import React, { useState } from 'react';

function BookingModal({ service, onClose, onConfirmBooking }) {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [date, setDate] = useState('');
  const [slot, setSlot] = useState('Morning (9 AM - 12 PM)');
  const [address, setAddress] = useState('');

  if (!service) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const newBooking = {
      id: Date.now(),
      serviceName: service.name,
      category: service.category,
      price: service.price,
      customerName,
      customerEmail,
      date,
      slot,
      address,
      status: 'Pending'
    };
    onConfirmBooking(newBooking);
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <div className="modal-header">
          <h3>Book: {service.name}</h3>
          <button className="close-btn" onClick={onClose}>✖</button>
        </div>
        <form onSubmit={handleSubmit}>
          <label>Your Name</label>
          <input 
            type="text" 
            required 
            placeholder="Enter your name"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
          />

          <label>Email (For Confirmation)</label>
          <input 
            type="email" 
            required 
            placeholder="you@example.com"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
          />

          <label>Select Date</label>
          <input 
            type="date" 
            required 
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />

          <label>Select Time Slot</label>
          <select value={slot} onChange={(e) => setSlot(e.target.value)}>
            <option value="Morning (9 AM - 12 PM)">Morning (9 AM - 12 PM)</option>
            <option value="Afternoon (12 PM - 4 PM)">Afternoon (12 PM - 4 PM)</option>
            <option value="Evening (4 PM - 7 PM)">Evening (4 PM - 7 PM)</option>
          </select>

          <label>Service Address</label>
          <textarea 
            required 
            placeholder="Door No, Street, Area"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />

          <div className="modal-actions">
            <button type="button" className="cancel-btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="confirm-btn">Confirm Booking (₹{service.price})</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default BookingModal;