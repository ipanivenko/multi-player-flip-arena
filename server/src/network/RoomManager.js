/**
 * RoomManager.js
 *
 * Manages multiple game rooms/sessions.
 * Each room is a separate game instance with its own GameState.
 *
 * FOR ASSIGNMENT 1: Handles multiplayer rooms
 * FOR ASSIGNMENT 2: Will also handle single-player rooms with NPCs
 */

import { GameState } from '../core/GameState.js';
import { v4 as uuidv4 } from 'uuid';

export class RoomManager {
  constructor() {
    this.rooms = new Map(); // roomId -> { gameState, hostId, socketIds }
  }

  /**
   * Create a new game room
   * @param {string} hostId - Host player ID
   * @param {Object} config - Game configuration
   * @returns {Object} { roomId, gameState }
   */
  createRoom(hostId, config = {}) {
    const roomId = uuidv4();
    const gameState = new GameState(config);

    this.rooms.set(roomId, {
      gameState,
      hostId,
      socketIds: new Set(), // Socket IDs of players in this room
      createdAt: Date.now()
    });

    return { roomId, gameState };
  }

  /**
   * Get a room by ID
   * @param {string} roomId
   * @returns {Object|null}
   */
  getRoom(roomId) {
    return this.rooms.get(roomId);
  }

  /**
   * Join a room
   * @param {string} roomId
   * @param {string} socketId
   * @param {Object} playerData - { id, name }
   * @returns {boolean}
   */
  joinRoom(roomId, socketId, playerData) {
    const room = this.rooms.get(roomId);
    if (!room) {
      return false;
    }

    // FOR ASSIGNMENT 2: Refuse connections if in single-player mode
    if (room.gameState.isSinglePlayer) {
      return false;
    }

    const success = room.gameState.addPlayer(playerData);
    if (success) {
      room.socketIds.add(socketId);
    }

    return success;
  }

  /**
   * Leave a room
   * @param {string} roomId
   * @param {string} socketId
   * @param {string} playerId
   */
  leaveRoom(roomId, socketId, playerId) {
    const room = this.rooms.get(roomId);
    if (!room) {
      return;
    }

    room.socketIds.delete(socketId);
    room.gameState.removePlayer(playerId);

    // If room is empty, clean it up
    if (room.socketIds.size === 0) {
      this.rooms.delete(roomId);
    }
  }

  /**
   * Get all socket IDs in a room
   * @param {string} roomId
   * @returns {Set<string>}
   */
  getRoomSockets(roomId) {
    const room = this.rooms.get(roomId);
    return room ? room.socketIds : new Set();
  }

  /**
   * Check if a player is the host
   * @param {string} roomId
   * @param {string} playerId
   * @returns {boolean}
   */
  isHost(roomId, playerId) {
    const room = this.rooms.get(roomId);
    return room && room.hostId === playerId;
  }

  /**
   * Get all active rooms (for debugging/admin)
   * @returns {Array}
   */
  getAllRooms() {
    return Array.from(this.rooms.entries()).map(([id, room]) => ({
      id,
      playerCount: room.gameState.players.size,
      status: room.gameState.status,
      isSinglePlayer: room.gameState.isSinglePlayer,
      createdAt: room.createdAt
    }));
  }

  /**
   * Clean up old/abandoned rooms
   * Call this periodically
   */
  cleanupOldRooms(maxAge = 3600000) { // 1 hour default
    const now = Date.now();
    const toDelete = [];

    this.rooms.forEach((room, roomId) => {
      if (now - room.createdAt > maxAge && room.socketIds.size === 0) {
        toDelete.push(roomId);
      }
    });

    toDelete.forEach(roomId => this.rooms.delete(roomId));
    return toDelete.length;
  }
}
