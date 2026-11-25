import React from 'react';

function ServiceCard({ service, onBookClick }) {
  return (
    <div className="service-card">
      <div className="service-badge">{service.category}</div>
      <h3>{service.name}</h3>
      <p className="service-desc">{service.description}</p>
      <div className="service-meta">
        <span className="price">₹{service.price}</span>
        <span className="duration">⏱ {service.duration}</span>
      </div>
      <button className="book-btn" onClick={() => onBookClick(service)}>
        Book Slot
      </button>
    </div>
  );
}

export default ServiceCard;