import React from 'react';

export default function Footer() {
  return (
    <footer className="footer-container">
      <div className="footer-inner">
        <p>© {new Date().getFullYear()} GoBus Systems. All rights reserved.</p>
        <div className="footer-links">
          <span>Terms of Service</span>
          <span>Privacy Policy</span>
          <span>Help Support</span>
        </div>
      </div>
    </footer>
  );
}
