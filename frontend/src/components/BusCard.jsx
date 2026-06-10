import React from 'react';
import { Clock, Armchair, ChevronDown, ChevronUp } from 'lucide-react';

export default function BusCard({ bus, onSelect, isExpanded }) {
  // Format departure & arrival dates nicely
  const formatTime = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString([], { day: '2-digit', month: 'short' });
  };

  return (
    <div className={`bus-card glass-panel animated-fadeIn ${isExpanded ? 'expanded' : ''}`}>
      <div className="bus-card-main">
        {/* Operator Name & Bus Type */}
        <div className="bus-identity">
          <h3>{bus.bus_name}</h3>
          <span className="bus-number">{bus.bus_number}</span>
          <span className="bus-badge">{bus.bus_type}</span>
        </div>

        {/* Timings & Duration */}
        <div className="bus-timing-container">
          <div className="timing-block text-left">
            <span className="time">{formatTime(bus.departure_time)}</span>
            <span className="date">{formatDate(bus.departure_time)}</span>
            <span className="city">{bus.source}</span>
          </div>

          <div className="duration-block">
            <span className="duration-line"></span>
            <span className="duration-text">
              <Clock size={12} />
              {bus.duration}
            </span>
          </div>

          <div className="timing-block text-right">
            <span className="time">{formatTime(bus.arrival_time)}</span>
            <span className="date">{formatDate(bus.arrival_time)}</span>
            <span className="city">{bus.destination}</span>
          </div>
        </div>

        {/* Price & Seats Available */}
        <div className="bus-pricing-cta">
          <div className="price-details">
            <span className="price-label">Price starting at</span>
            <span className="price-value">₹{parseFloat(bus.base_price).toFixed(2)}</span>
          </div>

          <div className="seats-available">
            <Armchair size={16} />
            <span>{bus.available_seats} seats left</span>
          </div>

          <button 
            className={`btn ${isExpanded ? 'btn-secondary' : 'btn-primary'}`}
            onClick={onSelect}
          >
            {isExpanded ? (
              <>
                Close
                <ChevronUp size={16} />
              </>
            ) : (
              <>
                Select Seats
                <ChevronDown size={16} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
