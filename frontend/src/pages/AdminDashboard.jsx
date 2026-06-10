import React, { useState, useEffect } from 'react';
import { apiRequest } from '../utils/api';
import { LayoutDashboard, Bus, MapPin, Receipt, Trash2, Edit, Plus, X, ArrowRight } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Active view tab: 'overview' | 'buses'
  const [adminTab, setAdminTab] = useState('overview');

  // Modal / Form state for Bus Add/Edit
  const [showBusModal, setShowBusModal] = useState(false);
  const [editingBus, setEditingBus] = useState(null); // null for new bus, bus object for edit
  const [busForm, setBusForm] = useState({
    name: '',
    bus_number: '',
    type: 'AC Seater',
    capacity: 40,
    price: ''
  });

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      // Fetch stats
      const statsData = await apiRequest('/admin/dashboard-stats');
      setStats(statsData.stats);
      setRecentBookings(statsData.recent_bookings);

      // Fetch buses
      const busesData = await apiRequest('/admin/buses');
      setBuses(busesData);
    } catch (err) {
      console.error(err);
      setError('Could not retrieve admin configurations. Check server status.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenAddModal = () => {
    setEditingBus(null);
    setBusForm({
      name: '',
      bus_number: '',
      type: 'AC Seater',
      capacity: 40,
      price: ''
    });
    setShowBusModal(true);
  };

  const handleOpenEditModal = (bus) => {
    setEditingBus(bus);
    setBusForm({
      name: bus.name,
      bus_number: bus.bus_number,
      type: bus.type,
      capacity: bus.capacity,
      price: bus.price
    });
    setShowBusModal(true);
  };

  const handleDeleteBus = async (busId) => {
    if (window.confirm("Are you sure you want to delete this bus? All schedules associated will be deleted.")) {
      try {
        await apiRequest(`/admin/buses/${busId}`, { method: 'DELETE' });
        fetchData();
      } catch (err) {
        alert(err.message || 'Error deleting bus.');
      }
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingBus) {
        // Edit Bus
        await apiRequest(`/admin/buses/${editingBus.id}`, {
          method: 'PUT',
          body: busForm
        });
      } else {
        // Add Bus
        await apiRequest('/admin/buses', {
          method: 'POST',
          body: busForm
        });
      }
      setShowBusModal(false);
      fetchData();
    } catch (err) {
      alert(err.message || 'Error processing bus details.');
    }
  };

  return (
    <div className="admin-dashboard-page animated-fadeIn">
      {/* Title */}
      <div className="admin-header-bar">
        <h2>Admin Management Portal</h2>
        <div className="admin-tab-nav glass-panel">
          <button 
            className={`admin-nav-tab ${adminTab === 'overview' ? 'active' : ''}`}
            onClick={() => setAdminTab('overview')}
          >
            <LayoutDashboard size={14} />
            Analytics Overview
          </button>
          <button 
            className={`admin-nav-tab ${adminTab === 'buses' ? 'active' : ''}`}
            onClick={() => setAdminTab('buses')}
          >
            <Bus size={14} />
            Manage Bus Fleet
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading-state-container glass-panel">
          <div className="spinner"></div>
          <p>Analyzing dashboard statistics...</p>
        </div>
      ) : error ? (
        <div className="error-state glass-panel">
          <p className="error-text">{error}</p>
          <button onClick={fetchData} className="btn btn-primary">Reconnect</button>
        </div>
      ) : (
        <>
          {/* 1. Analytics Overview View */}
          {adminTab === 'overview' && (
            <div className="admin-overview-view">
              
              {/* Stats Card Grid */}
              <div className="admin-stats-grid">
                <div className="stat-card glass-panel">
                  <div className="stat-icon-circle blue">
                    <Receipt size={20} />
                  </div>
                  <div className="stat-details">
                    <span className="stat-label">Total Bookings</span>
                    <span className="stat-value">{stats.bookings_count}</span>
                  </div>
                </div>

                <div className="stat-card glass-panel">
                  <div className="stat-icon-circle green">
                    <span>₹</span>
                  </div>
                  <div className="stat-details">
                    <span className="stat-label">Total Revenue</span>
                    <span className="stat-value">₹{parseFloat(stats.revenue).toFixed(2)}</span>
                  </div>
                </div>

                <div className="stat-card glass-panel">
                  <div className="stat-icon-circle purple">
                    <Bus size={20} />
                  </div>
                  <div className="stat-details">
                    <span className="stat-label">Buses in Fleet</span>
                    <span className="stat-value">{stats.buses_count}</span>
                  </div>
                </div>

                <div className="stat-card glass-panel">
                  <div className="stat-icon-circle orange">
                    <MapPin size={20} />
                  </div>
                  <div className="stat-details">
                    <span className="stat-label">Active Routes</span>
                    <span className="stat-value">{stats.routes_count}</span>
                  </div>
                </div>
              </div>

              {/* Recent Bookings Section */}
              <div className="recent-bookings-panel glass-panel">
                <h3>Recent Bookings</h3>
                {recentBookings.length === 0 ? (
                  <p className="text-secondary" style={{ marginTop: '1rem' }}>No bookings made on the system yet.</p>
                ) : (
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Booking ID</th>
                        <th>Trip</th>
                        <th>Bus Operator</th>
                        <th>Seats</th>
                        <th>Fare</th>
                        <th>Booking Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentBookings.map((b) => (
                        <tr key={b.booking_id}>
                          <td>#{b.booking_id}</td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                              {b.source} <ArrowRight size={12} /> {b.destination}
                            </div>
                          </td>
                          <td>{b.bus_name}</td>
                          <td className="text-mono">{b.seat_numbers}</td>
                          <td className="accent-text font-bold">₹{parseFloat(b.total_price).toFixed(2)}</td>
                          <td>{new Date(b.booking_date).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* 2. Fleet Management View */}
          {adminTab === 'buses' && (
            <div className="admin-fleet-view glass-panel">
              <div className="panel-header-action">
                <h3>Bus Fleet Directory</h3>
                <button onClick={handleOpenAddModal} className="btn btn-primary btn-icon">
                  <Plus size={16} />
                  Add Bus
                </button>
              </div>

              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Bus Info</th>
                    <th>Bus Number</th>
                    <th>Bus Type</th>
                    <th>Capacity</th>
                    <th>Base Ticket Fare</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {buses.map((bus) => (
                    <tr key={bus.id}>
                      <td className="font-bold">{bus.name}</td>
                      <td className="text-mono">{bus.bus_number}</td>
                      <td>
                        <span className="bus-badge">{bus.type}</span>
                      </td>
                      <td>{bus.capacity} seats</td>
                      <td className="accent-text font-bold">₹{parseFloat(bus.price).toFixed(2)}</td>
                      <td>
                        <div className="row-actions">
                          <button 
                            onClick={() => handleOpenEditModal(bus)} 
                            className="btn-row-action edit" 
                            title="Edit details"
                          >
                            <Edit size={14} />
                          </button>
                          <button 
                            onClick={() => handleDeleteBus(bus.id)} 
                            className="btn-row-action delete" 
                            title="Remove bus"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* 3. Add/Edit Bus Modal Overlay */}
      {showBusModal && (
        <div className="modal-overlay">
          <div className="modal-card glass-panel animated-fadeIn">
            <div className="modal-header">
              <h3>{editingBus ? 'Edit Bus Fleet Details' : 'Add New Bus to Fleet'}</h3>
              <button onClick={() => setShowBusModal(false)} className="close-btn">
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleFormSubmit} className="modal-form">
              <div className="form-group">
                <label>Bus Operator / Name</label>
                <input
                  type="text"
                  placeholder="e.g. Neeta Travels"
                  className="input-control"
                  required
                  value={busForm.name}
                  onChange={(e) => setBusForm({ ...busForm, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Registration Number</label>
                <input
                  type="text"
                  placeholder="e.g. MH-12-YT-8899"
                  className="input-control"
                  required
                  value={busForm.bus_number}
                  onChange={(e) => setBusForm({ ...busForm, bus_number: e.target.value })}
                />
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label>Bus Structure Type</label>
                  <select
                    className="input-control"
                    value={busForm.type}
                    onChange={(e) => setBusForm({ ...busForm, type: e.target.value })}
                  >
                    <option value="AC Seater">AC Seater</option>
                    <option value="AC Sleeper">AC Sleeper</option>
                    <option value="Non-AC Seater">Non-AC Seater</option>
                    <option value="Non-AC Sleeper">Non-AC Sleeper</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Price per seat (₹)</label>
                  <input
                    type="number"
                    placeholder="e.g. 750"
                    className="input-control"
                    required
                    min="100"
                    max="10000"
                    value={busForm.price}
                    onChange={(e) => setBusForm({ ...busForm, price: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Bus Capacity (Maximum seats)</label>
                <input
                  type="number"
                  placeholder="e.g. 40"
                  className="input-control"
                  required
                  min="10"
                  max="100"
                  value={busForm.capacity}
                  onChange={(e) => setBusForm({ ...busForm, capacity: parseInt(e.target.value) })}
                />
              </div>

              <div className="modal-actions" style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button 
                  type="button" 
                  onClick={() => setShowBusModal(false)} 
                  className="btn btn-secondary" 
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ flex: 2 }}
                >
                  {editingBus ? 'Save Details' : 'Deploy Bus'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
