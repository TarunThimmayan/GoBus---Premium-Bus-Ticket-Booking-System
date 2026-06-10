import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Bus, User, LogOut, LayoutDashboard, Ticket } from 'lucide-react';

export default function Navbar({ currentTab, setCurrentTab }) {
  const { user, logout, isAuthenticated, isAdmin } = useAuth();

  const handleNavClick = (tab) => {
    setCurrentTab(tab);
  };

  return (
    <header className="navbar-container">
      <div className="navbar-inner">
        {/* Logo */}
        <div className="nav-logo" onClick={() => handleNavClick('home')} style={{ cursor: 'pointer' }}>
          <div className="logo-icon">
            <Bus size={22} />
          </div>
          <span className="logo-text">Go<span>Bus</span></span>
        </div>

        {/* Navigation Links */}
        <nav className="nav-links">
          <button 
            className={`nav-item ${currentTab === 'home' ? 'active' : ''}`}
            onClick={() => handleNavClick('home')}
          >
            Find Buses
          </button>
          
          {isAuthenticated && (
            <button 
              className={`nav-item ${currentTab === 'bookings' ? 'active' : ''}`}
              onClick={() => handleNavClick('bookings')}
            >
              <Ticket size={16} />
              My Bookings
            </button>
          )}

          {isAdmin && (
            <button 
              className={`nav-item admin-badge ${currentTab === 'admin' ? 'active' : ''}`}
              onClick={() => handleNavClick('admin')}
            >
              <LayoutDashboard size={16} />
              Admin Portal
            </button>
          )}
        </nav>

        {/* User Account / Auth Section */}
        <div className="nav-auth">
          {isAuthenticated ? (
            <div className="user-profile-menu">
              <div className="user-info">
                <User size={16} className="text-secondary" />
                <span className="user-name">{user.name}</span>
              </div>
              <button onClick={logout} className="logout-btn" title="Sign Out">
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <button 
              onClick={() => handleNavClick('auth')} 
              className="btn btn-primary"
              style={{ padding: '0.5rem 1.25rem', fontSize: '0.875rem' }}
            >
              Sign In / Register
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
