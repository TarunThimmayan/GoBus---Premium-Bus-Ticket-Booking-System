import React, { useState, useEffect } from 'react';
import { apiRequest } from '../utils/api';
import Ticket from '../components/Ticket';
import { Ticket as TicketIcon, Compass } from 'lucide-react';

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/bookings/my-bookings');
      setBookings(data);
    } catch (err) {
      console.error(err);
      setError('Could not load your bookings. Session might have expired.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancelBooking = async (bookingId) => {
    try {
      await apiRequest(`/bookings/cancel/${bookingId}`, {
        method: 'POST'
      });
      // Refresh bookings list
      fetchBookings();
    } catch (err) {
      alert(err.message || 'Failed to cancel booking.');
    }
  };

  return (
    <div className="bookings-page animated-fadeIn">
      <div className="page-header" style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <h1 style={{ fontSize: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
          <TicketIcon size={28} className="text-primary" />
          My Boarding Passes
        </h1>
        <p className="text-secondary" style={{ marginTop: '0.25rem' }}>
          View, download, or manage your active bus tickets.
        </p>
      </div>

      {loading ? (
        <div className="loading-state-container glass-panel">
          <div className="spinner"></div>
          <p>Retrieving your boarding passes...</p>
        </div>
      ) : error ? (
        <div className="error-state glass-panel">
          <p className="error-text">{error}</p>
          <button onClick={fetchBookings} className="btn btn-primary">Try Again</button>
        </div>
      ) : bookings.length === 0 ? (
        <div className="empty-state glass-panel" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <Compass size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
          <h3>No Boarding Passes Yet</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            You haven't booked any bus trips. Find a route and book your first seat!
          </p>
        </div>
      ) : (
        <div className="tickets-list">
          {bookings.map((booking) => (
            <Ticket 
              key={booking.booking_id} 
              booking={booking} 
              onCancel={handleCancelBooking} 
            />
          ))}
        </div>
      )}
    </div>
  );
}
