# Railway Safety Monitoring System

This project contains a full-stack real-time web application to simulate and monitor a Railway Safety System. It incorporates an Express/Socket.IO backend and a React/Vite frontend.

## Project Structure

- `backend/`: Node.js + Express API server with Socket.IO for real-time WebSocket communication.
- `frontend/`: React SPA built with Vite. Contains an Admin Dashboard and Loco Pilot Dashboard.

## Running Locally

### 1. Start the Backend Server

```bash
cd backend
npm install
node index.js
```
The backend will run on `http://localhost:3001`.

### 2. Start the Frontend Development Server

Open a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` (or the port Vite provides) in your browser.

## Features

- **Admin Dashboard (`/admin`)**: Shows the status of 4 sensors. Allows you to manually toggle a "Force Safe" override for each sensor to manually manage issues. Provides a live track visualization.
- **Loco Pilot Dashboard (`/loco`)**: A distraction-free UI. Shows a massive SAFE or STOP indicator for the loco pilot depending on the overall status of the sensors.
- **Simulation**: Click the "Run Simulation" button in the Admin Dashboard to generate random sensor events to test how the system reacts without hardware.

## API Documentation

- `POST /api/data`: Hardware push endpoint. Send `{ s1: 0, s2: 1 }` to update sensors. `1 = safe`, `0 = obstacle`.
- `GET /api/status`: Fetch current system status.
- `POST /api/override`: Send `{ sensor: 's1', value: 1 }` to force override a sensor.

## Deployment Instructions

### Deploying to Render
1. Create a **Web Service** for the `backend` folder. Set the build command to `npm install` and start command to `node index.js`.
2. Create a **Static Site** for the `frontend` folder. Set the build command to `npm run build` and publish directory to `dist`.
3. In `frontend/src/components/AdminDashboard.jsx` and `LocoPilotDashboard.jsx`, update the `SOCKET_URL` to point to your deployed Render backend URL.

### Deploying Backend to Vercel
Vercel is primarily for Serverless functions. For WebSockets (Socket.IO), Render or Heroku or Railway.app are recommended. If you deploy the backend on Vercel, the app will fall back to HTTP long-polling instead of WebSockets. The frontend is perfectly suited for Vercel.
