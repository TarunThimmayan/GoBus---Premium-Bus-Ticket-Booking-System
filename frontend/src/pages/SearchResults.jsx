import React, { useState, useEffect } from 'react';
import { apiRequest } from '../utils/api';
import BusCard from '../components/BusCard';
import SeatMap from '../components/SeatMap';
import { ArrowLeft, SlidersHorizontal, ArrowUpDown, RefreshCw, Compass } from 'lucide-react';

export default function SearchResults({ searchParams, onBackToSearch, onBookingSuccess }) {
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedBusId, setExpandedBusId] = useState(null);

  // Filter state
  const [filterType, setFilterType] = useState('All'); // All, AC, Non-AC, Seater, Sleeper
  const [maxPrice, setMaxPrice] = useState(2000);

  // Sorting state
  const [sortBy, setSortBy] = useState('departure_time'); // departure_time, price, seats

  const fetchBuses = async () => {
    setLoading(true);
    setError('');
    try {
      const { from, to, date } = searchParams;
      const data = await apiRequest(`/buses/search?source=${from}&destination=${to}&date=${date}`);
      setBuses(data);
      
      // Determine max price dynamically from results
      if (data.length > 0) {
        const prices = data.map(b => parseFloat(b.base_price));
        setMaxPrice(Math.max(...prices) + 200);
      }
    } catch (err) {
      console.error(err);
      setError('Could not retrieve schedules. Please verify server connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBuses();
  }, [searchParams]);

  const handleBusSelect = (scheduleId) => {
    if (expandedBusId === scheduleId) {
      setExpandedBusId(null);
    } else {
      setExpandedBusId(scheduleId);
    }
  };

  const handleBooking = async (bookingPayload) => {
    try {
      const response = await apiRequest('/bookings/create', {
        method: 'POST',
        body: bookingPayload
      });
      
      // Handle Success
      onBookingSuccess(response);
    } catch (err) {
      throw err;
    }
  };

  // 1. Apply Filters
  const filteredBuses = buses.filter((bus) => {
    const price = parseFloat(bus.base_price);
    if (price > maxPrice) return false;

    if (filterType === 'AC') return bus.bus_type.includes('AC');
    if (filterType === 'Non-AC') return bus.bus_type.includes('Non-AC');
    if (filterType === 'Sleeper') return bus.bus_type.includes('Sleeper');
    if (filterType === 'Seater') return bus.bus_type.includes('Seater');
    
    return true;
  });

  // 2. Apply Sorting
  const sortedBuses = [...filteredBuses].sort((a, b) => {
    if (sortBy === 'price') {
      return parseFloat(a.base_price) - parseFloat(b.base_price);
    }
    if (sortBy === 'seats') {
      return b.available_seats - a.available_seats;
    }
    // Default departure time sort
    return new Date(a.departure_time) - new Date(b.departure_time);
  });

  return (
    <div className="search-results-page animated-fadeIn">
      {/* Header bar */}
      <div className="results-header-bar glass-panel">
        <button onClick={onBackToSearch} className="back-btn">
          <ArrowLeft size={16} />
          Modify Search
        </button>

        <div className="trip-summary-title">
          <h2>{searchParams.from} to {searchParams.to}</h2>
          <p>
            {new Date(searchParams.date).toLocaleDateString([], { 
              weekday: 'long', 
              day: 'numeric', 
              month: 'short', 
              year: 'numeric' 
            })}
          </p>
        </div>

        <button onClick={fetchBuses} className="refresh-btn" title="Refresh Listings">
          <RefreshCw size={16} />
        </button>
      </div>

      {/* Main content grid */}
      {loading ? (
        <div className="loading-state-container glass-panel">
          <div className="spinner"></div>
          <p>Finding best direct routes for your journey...</p>
        </div>
      ) : error ? (
        <div className="error-state glass-panel">
          <p className="error-text">{error}</p>
          <button onClick={fetchBuses} className="btn btn-primary">Retry</button>
        </div>
      ) : buses.length === 0 ? (
        <div className="empty-state glass-panel">
          <Compass size={48} />
          <h3>No Buses Scheduled</h3>
          <p>No bus operators are scheduled for {searchParams.from} to {searchParams.to} on this date.</p>
          <button onClick={onBackToSearch} className="btn btn-primary">Try Another Date</button>
        </div>
      ) : (
        <div className="results-layout">
          {/* Sidebar Filters */}
          <aside className="filters-sidebar glass-panel">
            <div className="sidebar-header">
              <SlidersHorizontal size={16} />
              <h4>Refine Search</h4>
            </div>

            {/* Bus Type Filters */}
            <div className="filter-group-box">
              <h5>Bus Type</h5>
              <div className="filter-options">
                {['All', 'AC', 'Non-AC', 'Seater', 'Sleeper'].map((type) => (
                  <button
                    key={type}
                    type="button"
                    className={`filter-badge ${filterType === type ? 'active' : ''}`}
                    onClick={() => setFilterType(type)}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Filter Slider */}
            <div className="filter-group-box">
              <h5>Max Ticket Fare: <span className="price-tag">₹{maxPrice}</span></h5>
              <input
                type="range"
                min="300"
                max="2500"
                step="50"
                className="price-slider"
                value={maxPrice}
                onChange={(e) => setMaxPrice(parseInt(e.target.value))}
              />
              <div className="slider-labels">
                <span>₹300</span>
                <span>₹2500</span>
              </div>
            </div>

            {/* Sort Dropdown */}
            <div className="filter-group-box">
              <h5>Sort By</h5>
              <div className="sort-select-wrapper">
                <ArrowUpDown size={14} className="select-icon" />
                <select
                  className="input-control"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="departure_time">Departure Time</option>
                  <option value="price">Fare: Low to High</option>
                  <option value="seats">Available Seats</option>
                </select>
              </div>
            </div>
          </aside>

          {/* Listings List */}
          <main className="listings-column">
            {sortedBuses.length === 0 ? (
              <div className="empty-state glass-panel" style={{ padding: '3rem' }}>
                <p>No buses match your filters. Try adjusting price range or tags.</p>
              </div>
            ) : (
              sortedBuses.map((bus) => (
                <div key={bus.schedule_id} className="listing-wrapper">
                  <BusCard
                    bus={bus}
                    isExpanded={expandedBusId === bus.schedule_id}
                    onSelect={() => handleBusSelect(bus.schedule_id)}
                  />

                  {/* Seat Map drawer */}
                  {expandedBusId === bus.schedule_id && (
                    <div className="seatmap-drawer">
                      <SeatMap bus={bus} onBook={handleBooking} />
                    </div>
                  )}
                </div>
              ))
            )}
          </main>
        </div>
      )}
    </div>
  );
}
