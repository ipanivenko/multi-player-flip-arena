/**
 * server.js
 *
 * Main entry point for Flip-Arena game server.
 * Handles both Assignment 1 (multiplayer) and Assignment 2 (NPC mode).
 */

import express from 'express';
import { createServer } from 'http';
import { SocketServer } from './network/SocketServer.js';
import cors from 'cors';

const app = express();
const httpServer = createServer(app);

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Server info endpoint (useful for debugging)
app.get('/info', (req, res) => {
  res.json({
    name: 'Flip-Arena Server',
    version: '1.0.0',
    assignments: ['multiplayer', 'npc-mode'],
    endpoints: {
      websocket: 'ws://localhost:3000',
      http: 'http://localhost:3000'
    }
  });
});

// Initialize Socket.io server
const socketServer = new SocketServer(httpServer);
console.log('Socket.io server initialized');

// Get room list (for debugging)
app.get('/rooms', (req, res) => {
  const rooms = socketServer.roomManager.getAllRooms();
  res.json({ rooms, count: rooms.length });
});

// Start server
const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║       Flip-arena Game Server           ║
╚════════════════════════════════════════╝

✅ Server running on http://localhost:${PORT}
  `);
});

let isShuttingDown = false;

const shutdown = (signal) => {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log(`\n${signal} received, shutting down gracefully...`);


  if (socketServer && socketServer.io) {
    console.log('Closing all socket connections...');
    socketServer.io.close(); 
  }

  const forceExit = setTimeout(() => {
    console.log('Forcing shutdown...');
    process.exit(1);
  }, 1000); 


  httpServer.close(() => {
    clearTimeout(forceExit);
    console.log('Server closed');
    process.exit(0);
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
