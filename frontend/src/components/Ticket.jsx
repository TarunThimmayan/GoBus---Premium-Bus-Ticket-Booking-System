import React from 'react';
import { Calendar, Armchair, UserCheck, ShieldAlert, CheckCircle, XCircle } from 'lucide-react';

export default function Ticket({ booking, onCancel }) {
  const isCancelled = booking.booking_status === 'cancelled';

  const formatDateTime = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleString([], { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric',
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className={`ticket-pass glass-panel animated-fadeIn ${isCancelled ? 'cancelled' : ''}`}>
      {/* Top Banner */}
      <div className="ticket-header">
        <div className="ticket-header-main">
          <h2>BOARDING PASS</h2>
          <span className={`status-tag ${booking.booking_status}`}>
            {booking.booking_status.toUpperCase()}
          </span>
        </div>
        <div className="ticket-route">
          <span className="route-city">{booking.source}</span>
          <span className="route-arrow">➔</span>
          <span className="route-city">{booking.destination}</span>
        </div>
      </div>

      {/* Ticket Body details */}
      <div className="ticket-body">
        <div className="ticket-column">
          <div className="detail-item">
            <span className="detail-label">OPERATOR</span>
            <span className="detail-value">{booking.bus_name}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">BUS NUMBER</span>
            <span className="detail-value text-mono">{booking.bus_number}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">BUS TYPE</span>
            <span className="detail-value">{booking.bus_type}</span>
          </div>
        </div>

        <div className="ticket-column">
          <div className="detail-item">
            <span className="detail-label">DEPARTURE</span>
            <span className="detail-value">
              <Calendar size={14} style={{ marginRight: '4px' }} />
              {formatDateTime(booking.departure_time)}
            </span>
          </div>
          <div className="detail-item">
            <span className="detail-label">ARRIVAL (EST)</span>
            <span className="detail-value">
              {formatDateTime(booking.arrival_time)}
            </span>
          </div>
          <div className="detail-item">
            <span className="detail-label">SEAT NO(S).</span>
            <span className="detail-value highlight">
              <Armchair size={14} style={{ marginRight: '4px' }} />
              {booking.seat_numbers}
            </span>
          </div>
        </div>

        <div className="ticket-column">
          <div className="detail-item">
            <span className="detail-label">TOTAL FARE</span>
            <span className="detail-value accent-text">₹{parseFloat(booking.total_price).toFixed(2)}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">BOOKED ON</span>
            <span className="detail-value">
              {new Date(booking.booking_date).toLocaleDateString()}
            </span>
          </div>
          <div className="detail-item">
            <span className="detail-label">CONTACT EMAIL</span>
            <span className="detail-value text-small">{booking.contact_email}</span>
          </div>
        </div>
      </div>

      {/* Passengers List */}
      <div className="ticket-passengers">
        <h4>Passenger Manifesto</h4>
        <table className="passenger-table">
          <thead>
            <tr>
              <th>Seat</th>
              <th>Passenger Name</th>
              <th>Age</th>
              <th>Gender</th>
            </tr>
          </thead>
          <tbody>
            {booking.passenger_details.map((passenger, index) => (
              <tr key={index}>
                <td className="text-mono">{passenger.seat_number}</td>
                <td>{passenger.name}</td>
                <td>{passenger.age}</td>
                <td>{passenger.gender}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer & Barcode */}
      <div className="ticket-footer">
        <div className="barcode-container">
          <div className="barcode-stripes">
            {/* Mocking a barcode visually with varying-width vertical stripes */}
            {[2, 4, 1, 3, 2, 1, 5, 2, 3, 1, 4, 2, 1, 2, 4, 3, 1, 2, 2, 5, 1, 3].map((width, idx) => (
              <span 
                key={idx} 
                className="barcode-line" 
                style={{ width: `${width}px`, marginRight: `${idx % 3 === 0 ? 2 : 1}px` }}
              ></span>
            ))}
          </div>
          <span className="barcode-value">GB-{booking.booking_id}-{new Date(booking.booking_date).getTime().toString().slice(-6)}</span>
        </div>

        {/* Cancellation CTA */}
        {!isCancelled && onCancel && (
          <button 
            onClick={() => {
              if (window.confirm("Are you sure you want to cancel this booking?")) {
                onCancel(booking.booking_id);
              }
            }} 
            className="btn btn-danger btn-sm"
            style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}
          >
            Cancel Booking
          </button>
        )}

        {isCancelled && (
          <div className="cancelled-notice">
            <ShieldAlert size={16} />
            <span>Ticket Cancelled</span>
          </div>
        )}
      </div>
    </div>
  );
}
