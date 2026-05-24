import React from 'react';
import AboutButton from './AboutButton';
import './Navbar.css';

export default function Navbar({ onAboutClick, activeTab, setActiveTab }) {
  // Ensure activeTab and setActiveTab are available
  if (!setActiveTab) {
    console.error('Navbar: setActiveTab prop is missing!');
  }
  
  return (
    <nav className="navbar">
      <div className="nav-title">IoT Health Monitoring System</div>
      <div className="nav-tabs">
        <button 
          className={`nav-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab && setActiveTab('dashboard')}
        >
          Dashboard
        </button>
        <button 
          className={`nav-tab ${activeTab === 'report' ? 'active' : ''}`}
          onClick={() => setActiveTab && setActiveTab('report')}
        >
          Report
        </button>
      </div>
      <div className="nav-right">
        <AboutButton onClick={onAboutClick} />
      </div>
    </nav>
  );
}