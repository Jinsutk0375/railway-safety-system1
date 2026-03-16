const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// In-memory data
let sensorData = {
  s1: 1, // 1 = safe, 0 = obstacle
  s2: 1,
  s3: 1,
  s4: 1,
};

// Toggle switches for manual override.
// According to requirements: effective_sensor = sensor OR override
// We'll store override as 0 or 1. (0 = no override, 1 = force safe)
// Alternatively, if the user meant override state overrides sensor state entirely, we can handle it in the getter.
let overrides = {
  s1: 0,
  s2: 0,
  s3: 0,
  s4: 0,
};

// We will compute effective status
const getEffectiveStatus = () => {
  const effectiveData = {
    s1: sensorData.s1 | overrides.s1,
    s2: sensorData.s2 | overrides.s2,
    s3: sensorData.s3 | overrides.s3,
    s4: sensorData.s4 | overrides.s4,
  };
  
  // Overall system is SAFE if ALL effective sensors are 1. STOP if ANY is 0.
  const overallStatus = (effectiveData.s1 === 1 && effectiveData.s2 === 1 && effectiveData.s3 === 1 && effectiveData.s4 === 1) 
    ? 'SAFE' : 'STOP';
    
  // Find which ones have issues
  const issues = [];
  if (effectiveData.s1 === 0) issues.push('S1');
  if (effectiveData.s2 === 0) issues.push('S2');
  if (effectiveData.s3 === 0) issues.push('S3');
  if (effectiveData.s4 === 0) issues.push('S4');

  return {
    rawSensors: sensorData,
    overrides,
    effectiveSensors: effectiveData,
    overallStatus,
    issues
  };
};

// API Endpoints
app.post('/api/data', (req, res) => {
  const { s1, s2, s3, s4 } = req.body;
  if (s1 !== undefined) sensorData.s1 = s1;
  if (s2 !== undefined) sensorData.s2 = s2;
  if (s3 !== undefined) sensorData.s3 = s3;
  if (s4 !== undefined) sensorData.s4 = s4;

  const currentStatus = getEffectiveStatus();
  io.emit('statusUpdate', currentStatus);
  
  res.json({ message: 'Data received', status: currentStatus });
});

app.get('/api/status', (req, res) => {
  res.json(getEffectiveStatus());
});

// Set an override
app.post('/api/override', (req, res) => {
  const { sensor, value } = req.body; // e.g., sensor: 's1', value: 1
  if (overrides[sensor] !== undefined) {
    overrides[sensor] = value;
    const currentStatus = getEffectiveStatus();
    io.emit('statusUpdate', currentStatus);
    res.json({ message: 'Override updated', status: currentStatus });
  } else {
    res.status(400).json({ error: 'Invalid sensor' });
  }
});

// Trigger demo simulation data
app.post('/api/simulate', (req, res) => {
  // Randomly set one sensor to 0, or all to 1
  const allSafe = Math.random() > 0.5;
  if (allSafe) {
    sensorData = { s1: 1, s2: 1, s3: 1, s4: 1 };
  } else {
    const randomSensor = 's' + (Math.floor(Math.random() * 4) + 1);
    sensorData = { s1: 1, s2: 1, s3: 1, s4: 1 };
    sensorData[randomSensor] = 0;
  }
  
  const currentStatus = getEffectiveStatus();
  io.emit('statusUpdate', currentStatus);
  res.json({ message: 'Simulation ran', status: currentStatus });
});

// WebSocket connection
io.on('connection', (socket) => {
  console.log('Client connected');
  socket.emit('statusUpdate', getEffectiveStatus());
  
  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});
