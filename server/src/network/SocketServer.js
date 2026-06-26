/**
 * SocketServer.js
 *
 * Main Socket.io server - now refactored into modular handlers.
 * This file coordinates between different handler modules.
 *
 * Structure:
 * - RoomHandlers: Room creation, joining, leaving (Assignment 1)

 */

import { Server } from 'socket.io';
import { RoomManager } from './RoomManager.js';
import { RoomHandlers } from './handlers/RoomHandlers.js';
import { GameHandlers } from './handlers/GameHandlers.js';
import { BotHandler } from './handlers/BotHandlers.js';


export class SocketServer {
  constructor(httpServer) {
    this.io = new Server(httpServer, {
      cors: {
        origin: '*', // Configure appropriately for production
        methods: ['GET', 'POST']
      }
    });

    this.roomManager = new RoomManager();

    // Initialize handler modules
    this.botHandler = new BotHandler(this.roomManager, this.io);
    this.roomHandlers = new RoomHandlers(this.io, this.roomManager);
    this.gameHandlers = new GameHandlers(this.io, this.roomManager, this.botHandler);


    this.setupEventHandlers();

    // Cleanup old rooms every 30 minutes
    setInterval(() => {
      const cleaned = this.roomManager.cleanupOldRooms();
      if (cleaned > 0) {
        console.log(`Cleaned up ${cleaned} old rooms`);
      }
    }, 30 * 60 * 1000);
  }

  setupEventHandlers() {
    this.io.on('connection', (socket) => {
      // Store player info on socket
      socket.playerData = { id: socket.id, roomId: null };

      // Assignment 1: Multiplayer events
      this.setupMultiplayerEvents(socket);

      // Disconnect handling
      this.handleDisconnect(socket);
    });
  }

  /**
   * Setup multiplayer events (Assignment 1)
   */
  setupMultiplayerEvents(socket) {
    // Room management
    this.roomHandlers.handleCreateRoom(socket);
    this.roomHandlers.handleJoinRoom(socket);

    // Game flow
    this.gameHandlers.handleStartGame(socket);
    this.gameHandlers.handlePlayerMove(socket);
    this.gameHandlers.handlePauseGame(socket);
    this.gameHandlers.handleResumeGame(socket);
    this.gameHandlers.handleQuitGame(socket, this.roomHandlers);
    this.gameHandlers.handlePlayAgain(socket);
  }

  /**
   * Handle player disconnect
   */
  handleDisconnect(socket) {
    socket.on('disconnect', () => {
      this.roomHandlers.handlePlayerLeave(socket);
    });
  }
}
