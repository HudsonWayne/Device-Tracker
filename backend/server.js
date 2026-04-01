// backend/server.js
import express from 'express';
import { WebSocketServer } from 'ws';
import path from 'path';

const app = express();
app.use(express.json());

const PORT = 3000;

// Serve frontend files
app.use(express.static(path.resolve('../frontend')));

const server = app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

// WebSocket server
const wss = new WebSocketServer({ server });

let deviceLocations = {};

wss.on('connection', (ws) => {
  console.log('Dashboard connected');

  // Send existing locations to new client
  ws.send(JSON.stringify({ type: 'init', data: deviceLocations }));

  ws.on('message', (message) => {
    const msg = JSON.parse(message);

    if (msg.type === 'locationUpdate') {
      const { deviceId, lat, lng } = msg.data;
      deviceLocations[deviceId] = { lat, lng };

      // Broadcast to all connected clients
      wss.clients.forEach(client => {
        if (client.readyState === client.OPEN) {
          client.send(JSON.stringify({ type: 'update', data: { deviceId, lat, lng } }));
        }
      });
    }
  });
});