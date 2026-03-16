import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import AdminDashboard from './components/AdminDashboard';
import LocoPilotDashboard from './components/LocoPilotDashboard';
import './index.css';

function App() {
  return (
    <Router>
      <div className="app-container">
        <nav className="navbar">
          <div className="nav-brand">RailSafe Monitor</div>
          <div className="nav-links">
            <Link to="/admin" className="nav-link">Admin</Link>
            <Link to="/loco" className="nav-link">Loco Pilot</Link>
          </div>
        </nav>
        
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/loco" element={<LocoPilotDashboard />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

function Home() {
  return (
    <div className="home-container">
      <h1>Railway Safety Monitoring System</h1>
      <p>Select a dashboard to continue:</p>
      <div className="dashboard-cards">
        <Link to="/admin" className="dashboard-card">
          <h2>Admin Control Center</h2>
          <p>Full system monitoring, override controls, and detailed sensor data.</p>
        </Link>
        <Link to="/loco" className="dashboard-card primary">
          <h2>Loco Pilot View</h2>
          <p>Distraction-free, high-visibility status indicators.</p>
        </Link>
      </div>
    </div>
  );
}

export default App;
