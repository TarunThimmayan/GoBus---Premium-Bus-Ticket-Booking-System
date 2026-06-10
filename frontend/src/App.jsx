import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import SearchResults from './pages/SearchResults';
import Bookings from './pages/Bookings';
import LoginRegister from './pages/LoginRegister';
import AdminDashboard from './pages/AdminDashboard';
import { CheckCircle2, Ticket, X } from 'lucide-react';

function AppContent() {
  const { isAuthenticated, user, logout } = useAuth();
  
  // Navigation Tabs: 'home' | 'results' | 'bookings' | 'admin' | 'auth'
  const [currentTab, setCurrentTab] = useState('home');
  const [searchParams, setSearchParams] = useState(null);

  // Success Booking Modal State
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [lastBookingData, setLastBookingData] = useState(null);

  const handleSearch = (params) => {
    setSearchParams(params);
    setCurrentTab('results');
  };

  const handleBookingSuccess = (bookingDetails) => {
    setLastBookingData(bookingDetails);
    setShowSuccessModal(true);
  };

  const handleViewTickets = () => {
    setShowSuccessModal(false);
    
    if (isAuthenticated) {
      setCurrentTab('bookings');
    } else {
      // If booked as guest, prompt to sign in or register to see booking history,
      // but let them know it's successfully saved in database.
      setCurrentTab('auth');
    }
  };

  // Render active tab page content
  const renderPage = () => {
    switch (currentTab) {
      case 'home':
        return <Home onSearch={handleSearch} />;
      case 'results':
        return (
          <SearchResults 
            searchParams={searchParams}
            onBackToSearch={() => setCurrentTab('home')}
            onBookingSuccess={handleBookingSuccess}
          />
        );
      case 'bookings':
        return <Bookings />;
      case 'admin':
        return <AdminDashboard />;
      case 'auth':
        return <LoginRegister onAuthSuccess={() => setCurrentTab('home')} />;
      default:
        return <Home onSearch={handleSearch} />;
    }
  };

  return (
    <div className="app-container">
      {/* Global Navbar */}
      <Navbar currentTab={currentTab} setCurrentTab={setCurrentTab} />

      {/* Main Container */}
      <main className="main-content">
        {renderPage()}
      </main>

      {/* Success Booking Popup */}
      {showSuccessModal && lastBookingData && (
        <div className="modal-overlay">
          <div className="modal-card glass-panel animated-fadeIn" style={{ maxWidth: '400px', textAlign: 'center', padding: '2.5rem' }}>
            <div className="success-icon-container" style={{ display: 'inline-flex', background: 'rgba(16, 185, 129, 0.1)', padding: '1rem', borderRadius: '50%', color: 'var(--accent)', marginBottom: '1.25rem' }}>
              <CheckCircle2 size={48} />
            </div>
            
            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Booking Confirmed!</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.5', marginBottom: '1.5rem' }}>
              Your ticket has been booked successfully. Seats reserved: <strong className="text-mono" style={{ color: 'var(--primary)' }}>{lastBookingData.seats_booked}</strong>.
            </p>
            
            <div className="price-summary-card" style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span>Transaction Ref:</span>
                <span className="text-mono">TXN-{lastBookingData.booking_id}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '1rem', marginTop: '0.5rem', color: 'var(--accent)' }}>
                <span>Amount Paid:</span>
                <span>₹{parseFloat(lastBookingData.total_price).toFixed(2)}</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <button onClick={handleViewTickets} className="btn btn-primary" style={{ width: '100%' }}>
                <Ticket size={16} />
                {isAuthenticated ? 'View My Boarding Passes' : 'Sign In to View Dashboard'}
              </button>
              
              <button onClick={() => setShowSuccessModal(false)} className="btn btn-secondary" style={{ width: '100%' }}>
                Book Another Trip
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Footer */}
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
