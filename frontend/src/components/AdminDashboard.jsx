import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { Shield, AlertTriangle, Cpu, RefreshCw, Activity } from 'lucide-react';

const SOCKET_URL = "https://railway-safety-system1.onrender.com";
export default function AdminDashboard() {
  const [statusData, setStatusData] = useState(null);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    // Initial fetch
    fetch(`${SOCKET_URL}/api/status`)
      .then(res => res.json())
      .then(data => setStatusData(data))
      .catch(err => console.error('Failed to fetch status:', err));

    // Socket connection
    const newSocket = io(SOCKET_URL);
    setSocket(newSocket);

    newSocket.on('statusUpdate', (data) => {
      setStatusData(data);
    });

    return () => newSocket.disconnect();
  }, []);

  const handleOverride = (sensorId, currentValue) => {
    // Toggle the override 0 or 1
    const newValue = currentValue === 1 ? 0 : 1;
    fetch(`${SOCKET_URL}/api/override`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sensor: sensorId, value: newValue })
    });
  };

  const triggerSimulation = () => {
    fetch(`${SOCKET_URL}/api/simulate`, { method: 'POST' });
  };

  if (!statusData) {
    return (
      <div className="panel" style={{ textAlign: 'center', padding: '4rem' }}>
        <RefreshCw className="lucide-spin" size={32} style={{ animation: 'spin 2s linear infinite', marginBottom: '1rem' }} />
        <h2>Connecting to System...</h2>
      </div>
    );
  }

  const { rawSensors, overrides, effectiveSensors, overallStatus, issues } = statusData;
  const isSafe = overallStatus === 'SAFE';

  return (
    <div className="admin-dashboard">
      <div className="panel-header">
        <div>
          <h2>Control Center</h2>
          <p style={{ color: 'var(--text-muted)' }}>Real-time monitoring and administrative override control</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn" onClick={triggerSimulation}>
            <Activity size={18} /> Run Simulation
          </button>
          <div className={`status-badge ${isSafe ? 'safe' : 'stop'}`} style={{ fontSize: '1.2rem', padding: '0.5rem 1.5rem' }}>
            {isSafe ? <Shield size={20} style={{ marginRight: '8px' }}/> : <AlertTriangle size={20} style={{ marginRight: '8px' }}/>}
            SYSTEM {overallStatus}
          </div>
        </div>
      </div>

      <div className="panel">
        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Cpu size={20} /> Sensor Array Status
        </h3>
        
        <div className="grid grid-4">
          {['s1', 's2', 's3', 's4'].map((sensor) => {
            const isRawSafe = rawSensors[sensor] === 1;
            const isOverrideActive = overrides[sensor] === 1;
            const isEffectiveSafe = effectiveSensors[sensor] === 1;
            
            // Determine visual state
            let badgeClass = 'safe';
            let statusText = 'SAFE';
            
            if (!isEffectiveSafe) {
              badgeClass = 'stop';
              statusText = 'OBSTACLE';
            } else if (!isRawSafe && isEffectiveSafe) {
              badgeClass = 'fault';
              statusText = 'OVERRIDDEN';
            }

            return (
              <div key={sensor} className="panel sensor-card">
                <div className="sensor-row">
                  <h3 style={{ textTransform: 'uppercase' }}>Sensor {sensor.substring(1)}</h3>
                  <span className={`status-badge ${badgeClass}`}>{statusText}</span>
                </div>
                
                <div style={{ marginTop: 'auto' }}>
                  <div className="sensor-row" style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                    <span>Hardware State:</span>
                    <span style={{ color: isRawSafe ? 'var(--safe-green)' : 'var(--danger-red)' }}>
                      {isRawSafe ? 'Clear (1)' : 'Detect (0)'}
                    </span>
                  </div>
                  
                  <div className="sensor-row" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px' }}>
                    <span style={{ fontSize: '0.9rem' }}>Force Safe Override</span>
                    <label className="toggle-switch">
                      <input 
                        type="checkbox" 
                        checked={isOverrideActive} 
                        onChange={() => handleOverride(sensor, overrides[sensor])} 
                      />
                      <span className="slider"></span>
                    </label>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        <div style={{ marginTop: '3rem' }}>
          <h3>Live Track Visualization</h3>
          <div className="track-container">
            <div className="track-connector"></div>
            {['s1', 's2', 's3', 's4'].map((sensor, i) => (
               <div 
                 key={sensor} 
                 className={`track-segment ${effectiveSensors[sensor] === 1 ? 'safe' : 'stop'}`}
                 style={{ zIndex: 1 }}
               >
                 SEGMENT {i + 1}
               </div>
            ))}
          </div>
          {!isSafe && (
            <div style={{ color: 'var(--warning-yellow)', display: 'flex', alignItems: 'center', gap: '8px', marginTop: '1rem' }}>
              <AlertTriangle size={18} />
              <span>Obstacles detected on: {issues.join(', ')}. Train must stop.</span>
            </div>
          )}
        </div>
      </div>
      <style>{`
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
