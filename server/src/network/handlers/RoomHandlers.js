/**
 * RoomHandlers.js
 *
 * Handles room creation and player joining logic.
 * Assignment 1: Multiplayer room management
 */

export class RoomHandlers {
  constructor(io, roomManager) {
    this.io = io;
    this.roomManager = roomManager;
  }

  /**
   * HOST creates a new game room
   */
  handleCreateRoom(socket) {
    socket.on('create_room', (data, callback) => {
      try {
        const config = {
          boardWidth: data.boardWidth || 12,
          boardHeight: data.boardHeight || 12,
          gameDuration: data.gameDuration || 30,
          isSinglePlayer: data.isSinglePlayer || false
        };

        const { roomId, gameState } = this.roomManager.createRoom(socket.id, config);

        // Add host as first player
        const hostPlayer = {
          id: socket.id,
          name: data.playerName || 'Host',
          isNPC: false
        };

        gameState.addPlayer(hostPlayer);
        this.roomManager.getRoom(roomId).socketIds.add(socket.id);

        socket.playerData.roomId = roomId;
        socket.join(roomId);

        callback({ success: true, roomId, gameState: gameState.toJSON() });
      } catch (error) {
        console.error('Error creating room:', error);
        callback({ success: false, error: error.message });
      }
    });
  }

  /**
   * Player joins an existing room
   */
  handleJoinRoom(socket) {
    socket.on('join_room', (data, callback) => {
      try {
        const { roomId, playerName } = data;
        const room = this.roomManager.getRoom(roomId);

        if (!room) {
          return callback({ success: false, error: 'Room not found' });
        }

        if (room.gameState.isSinglePlayer) {
          return callback({ success: false, error: 'Room is in single-player mode' });
        }

        // Check if player name is already taken in this room
        const existingPlayers = Array.from(room.gameState.players.values());
        const nameTaken = existingPlayers.some(p => p.name === playerName);
        if (nameTaken) {
          return callback({ success: false, error: 'This name is already in use. Please choose a different name.' });
        }

        const playerData = {
          id: socket.id,
          name: playerName
        };

        const success = this.roomManager.joinRoom(roomId, socket.id, playerData);

        if (!success) {
          return callback({ success: false, error: 'Cannot join room' });
        }

        socket.playerData.roomId = roomId;
        socket.join(roomId);

        // Notify all players in room
        this.io.to(roomId).emit('player_joined', {
          player: room.gameState.players.get(socket.id),
          gameState: room.gameState.toJSON()
        });

        callback({ success: true, gameState: room.gameState.toJSON() });
      } catch (error) {
        console.error('Error joining room:', error);
        callback({ success: false, error: error.message });
      }
    });
  }

  /**
   * Player leaves/disconnects from room
   */
  handlePlayerLeave(socket) {
    const roomId = socket.playerData.roomId;
    if (!roomId) return;

    const room = this.roomManager.getRoom(roomId);
    if (!room) return;

    const player = room.gameState.players.get(socket.id);
    const playerName = player ? player.name : 'Unknown';

    this.roomManager.leaveRoom(roomId, socket.id, socket.id);

    // Notify remaining players
    this.io.to(roomId).emit('player_left', {
      playerName,
      gameState: room.gameState.toJSON()
    });

    socket.leave(roomId);
  }
}
