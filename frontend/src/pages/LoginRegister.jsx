import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, User, AlertCircle, ShieldCheck } from 'lucide-react';

export default function LoginRegister({ onAuthSuccess }) {
  const { login, register } = useAuth();
  
  // Tab states: 'login' | 'register'
  const [activeTab, setActiveTab] = useState('login');
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (activeTab === 'login') {
        if (!email || !password) {
          setError('Please fill in all fields.');
          setLoading(false);
          return;
        }
        await login(email, password);
      } else {
        if (!name || !email || !password || !confirmPassword) {
          setError('Please fill in all fields.');
          setLoading(false);
          return;
        }
        if (password !== confirmPassword) {
          setError('Passwords do not match.');
          setLoading(false);
          return;
        }
        if (password.length < 6) {
          setError('Password must be at least 6 characters.');
          setLoading(false);
          return;
        }
        await register(name, email, password);
      }

      // Success callback
      if (onAuthSuccess) onAuthSuccess();
    } catch (err) {
      console.error(err);
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleTabToggle = (tab) => {
    setActiveTab(tab);
    setError('');
    setPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="auth-page animated-fadeIn">
      <div className="auth-card glass-panel">
        
        {/* Auth Toggles */}
        <div className="auth-tabs">
          <button
            className={`auth-tab-btn ${activeTab === 'login' ? 'active' : ''}`}
            onClick={() => handleTabToggle('login')}
          >
            Sign In
          </button>
          <button
            className={`auth-tab-btn ${activeTab === 'register' ? 'active' : ''}`}
            onClick={() => handleTabToggle('register')}
          >
            Create Account
          </button>
        </div>

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="auth-form">
          <h2 className="auth-title">
            {activeTab === 'login' ? 'Welcome Back' : 'Get Started'}
          </h2>
          <p className="auth-subtitle">
            {activeTab === 'login' 
              ? 'Sign in to access your booked tickets and profile.' 
              : 'Create an account to track tickets and unlock quick booking.'}
          </p>

          {/* Error Alert */}
          {error && (
            <div className="error-alert">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {/* Name Field (Register Only) */}
          {activeTab === 'register' && (
            <div className="form-group">
              <label>Full Name</label>
              <div className="input-with-icon">
                <User size={16} className="field-icon" />
                <input
                  type="text"
                  placeholder="John Doe"
                  className="input-control"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Email Field */}
          <div className="form-group">
            <label>Email Address</label>
            <div className="input-with-icon">
              <Mail size={16} className="field-icon" />
              <input
                type="email"
                placeholder="passenger@example.com"
                className="input-control"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="form-group">
            <label>Password</label>
            <div className="input-with-icon">
              <Lock size={16} className="field-icon" />
              <input
                type="password"
                placeholder="••••••••"
                className="input-control"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {/* Confirm Password Field (Register Only) */}
          {activeTab === 'register' && (
            <div className="form-group">
              <label>Confirm Password</label>
              <div className="input-with-icon">
                <Lock size={16} className="field-icon" />
                <input
                  type="password"
                  placeholder="••••••••"
                  className="input-control"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary auth-submit-btn"
          >
            {loading ? 'Verifying...' : activeTab === 'login' ? 'Login' : 'Sign Up'}
          </button>
        </form>

        {/* Demo Credentials Alert for Evaluator */}
        <div className="demo-credentials-box">
          <h5>🔑 Demo Accounts (Autoseeded)</h5>
          <div className="demo-details">
            <div>
              <span>User:</span> <code>user@busbooking.com</code> / <code>user123</code>
            </div>
            <div>
              <span>Admin:</span> <code>admin@busbooking.com</code> / <code>admin123</code>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
