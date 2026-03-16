import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { AlertOctagon, CheckCircle2 } from 'lucide-react';

const SOCKET_URL = "https://railway-safety-system1.onrender.com";

export default function LocoPilotDashboard() {
  const [statusData, setStatusData] = useState(null);

  useEffect(() => {
    fetch(`${SOCKET_URL}/api/status`)
      .then(res => res.json())
      .then(data => setStatusData(data))
      .catch(err => console.error(err));

    const socket = io(SOCKET_URL);
    socket.on('statusUpdate', (data) => {
      setStatusData(data);
    });

    return () => socket.disconnect();
  }, []);

  if (!statusData) {
    return <div className="loco-pilot-container"><h1>Loading...</h1></div>;
  }

  const { overallStatus, issues } = statusData;
  const isSafe = overallStatus === 'SAFE';

  return (
    <div className={`loco-pilot-container ${isSafe ? 'loco-safe' : 'loco-stop'}`}>
      {isSafe ? (
        <CheckCircle2 size={120} color="var(--safe-green)" style={{ marginBottom: '2rem' }} />
      ) : (
        <AlertOctagon size={120} color="var(--danger-red)" style={{ marginBottom: '2rem' }} />
      )}
      
      <h1 className="loco-main-text">{overallStatus}</h1>
      
      {!isSafe && (
        <div className="loco-sub-text">
          OBSTACLE AHEAD: SEGMENT {issues.map(i => i.replace('S', '')).join(', ')}
        </div>
      )}
      
      {isSafe && (
        <div className="loco-sub-text">
          TRACK CLEAR - PROCEED
        </div>
      )}
    </div>
  );
}
