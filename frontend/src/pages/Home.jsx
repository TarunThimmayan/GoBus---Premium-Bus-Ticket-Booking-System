import React, { useState, useEffect } from 'react';
import { apiRequest } from '../utils/api';
import { Search, MapPin, Calendar, AlertCircle } from 'lucide-react';

export default function Home({ onSearch }) {
  const [sources, setSources] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [fromCity, setFromCity] = useState('');
  const [toCity, setToCity] = useState('');
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Set minimum date to today
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    async function fetchCities() {
      try {
        const data = await apiRequest('/buses/cities');
        setSources(data.sources);
        setDestinations(data.destinations);
        
        if (data.sources.length > 0) setFromCity(data.sources[0]);
        if (data.destinations.length > 0) {
          // Select a default destination different from source if possible
          const diff = data.destinations.find(c => c !== data.sources[0]) || data.destinations[0];
          setToCity(diff);
        }
      } catch (err) {
        console.error('Error loading cities:', err.message);
        setError('Could not connect to database to fetch cities. Please make sure the backend server is running and MySQL is active.');
      } finally {
        setLoading(false);
      }
    }
    fetchCities();

    // Default search date is today
    setDate(today);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!fromCity || !toCity || !date) {
      setError('Please select origin, destination, and travel date.');
      return;
    }

    if (fromCity === toCity) {
      setError('Origin and destination cities cannot be the same.');
      return;
    }

    onSearch({ from: fromCity, to: toCity, date });
  };

  return (
    <div className="home-page animated-fadeIn">
      {/* Hero Section */}
      <section className="hero-section">
        <h1>Travel Smart. Go Comfortably.</h1>
        <p>Book premium bus tickets at the best prices with real-time seat tracking.</p>
      </section>

      {/* Search Console Card */}
      <div className="search-console-wrapper glass-panel">
        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Connecting to database...</p>
          </div>
        ) : (
          <form onSubmit={handleSearchSubmit} className="search-form">
            <div className="search-fields-grid">
              
              {/* Origin Dropdown */}
              <div className="form-group">
                <label><MapPin size={14} className="input-icon" /> FROM</label>
                <select 
                  className="input-control select-control"
                  value={fromCity}
                  onChange={(e) => setFromCity(e.target.value)}
                >
                  {sources.map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>

              {/* Destination Dropdown */}
              <div className="form-group">
                <label><MapPin size={14} className="input-icon" /> TO</label>
                <select 
                  className="input-control select-control"
                  value={toCity}
                  onChange={(e) => setToCity(e.target.value)}
                >
                  {destinations.map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>

              {/* Date Selector */}
              <div className="form-group">
                <label><Calendar size={14} className="input-icon" /> DATE OF JOURNEY</label>
                <input 
                  type="date"
                  min={today}
                  className="input-control"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>

            </div>

            {error && (
              <div className="error-alert">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <button type="submit" className="btn btn-primary search-btn">
              <Search size={18} />
              Search Buses
            </button>
          </form>
        )}
      </div>

      {/* Visual Features Section */}
      <section className="features-grid grid-3">
        <div className="feature-card glass-panel">
          <span className="feature-emoji">🛡️</span>
          <h3>Secure Checkout</h3>
          <p>Your transactions are fully encrypted. Book tickets with total peace of mind.</p>
        </div>
        <div className="feature-card glass-panel">
          <span className="feature-emoji">⚡</span>
          <h3>Instant Boarding</h3>
          <p>Get confirmation instantly. No printouts needed, show digital boarding pass.</p>
        </div>
        <div className="feature-card glass-panel">
          <span className="feature-emoji">💺</span>
          <h3>Choose Comfort</h3>
          <p>Compare operators, AC / Sleeper options, and pick your preferred seat maps.</p>
        </div>
      </section>
    </div>
  );
}
