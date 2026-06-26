/**
 * GameHandlers.js
 *
 * Handles core game logic events.
 * Assignment 1: Game flow (start, moves, pause, resume, quit)
 */

import { GAME_STATUS, GameState } from '../../core/GameState.js';

export class GameHandlers {
  constructor(io, roomManager, botHandler) {
    this.io = io;
    this.roomManager = roomManager;
    this.botHandler = botHandler;
  }

  /**
   * HOST starts the game
   */
  handleStartGame(socket) {
    socket.on('start_game', (callback) => {
      try {
        const roomId = socket.playerData.roomId;
        if (!roomId) {
          return callback({ success: false, error: 'Not in a room' });
        }

        const room = this.roomManager.getRoom(roomId);
        if (!this.roomManager.isHost(roomId, socket.id)) {
          return callback({ success: false, error: 'Only host can start game' });
        }

        const success = room.gameState.startGame();
        if (!success) {
          return callback({ success: false, error: 'Cannot start game' });
        }

        // Notify all players
        this.io.to(roomId).emit('game_started', {
          gameState: room.gameState.toJSON()
        });

        // Start game timer
        this.startGameTimer(roomId);

        callback({ success: true });
      } catch (error) {
        console.error('Error starting game:', error);
        callback({ success: false, error: error.message });
      }
    });

    //  Single player 
    socket.on('start_game_single', ({ bots }, callback) => {
      try {
        const roomId = socket.playerData.roomId;
        if (!roomId) {
          return callback({ success: false, error: 'Not in a room' });
        }

        const room = this.roomManager.getRoom(roomId);
        if (!this.roomManager.isHost(roomId, socket.id)) {
          return callback({ success: false, error: 'Only host can start game' });
        }

        // Mark game as single-player
        room.gameState.isSinglePlayer = true;

        // Store raw bot configs (useful for debugging / replays)
        room.gameState.npcConfig = bots;

        bots.forEach((bot, index) => {
          const level = bot.level || 'easy';
          const strategy = bot.strategy || 'balanced';
          const speed = bot.speed || 'normal';

          const levelLabel = level.charAt(0).toUpperCase() + level.slice(1);
          const strategyLabel = strategy.charAt(0).toUpperCase() + strategy.slice(1);
          const speedLabel = speed.charAt(0).toUpperCase() + speed.slice(1);

          room.gameState.addPlayer({
            id: `BOT_${index + 1}`,
            name: `Bot_${index + 1} ${levelLabel}•${strategyLabel}•${speedLabel}`,
            isNPC: true,
            level,
            strategy,
            speed,
          });
        });

        const success = room.gameState.startGame();
        if (!success) {
          return callback({ success: false, error: 'Cannot start game' });
        }

        this.io.to(roomId).emit('game_started', {
          gameState: room.gameState.toJSON(),
        });

        this.startGameTimer(roomId);

        this.botHandler.startForRoom(roomId);


        callback({ success: true });
      } catch (error) {
        console.error('Error starting single-player game:', error);
        callback({ success: false, error: error.message });
      }
    });


  }

  /**
   * Player makes a move
   */
  handlePlayerMove(socket) {
    socket.on('player_move', (data, callback) => {
      try {
        const roomId = socket.playerData.roomId;
        if (!roomId) {
          return callback({ success: false, error: 'Not in a room' });
        }

        const room = this.roomManager.getRoom(roomId);
        const { x, y } = data;

        const result = room.gameState.processMove(socket.id, x, y);
        if (!result) {
          return callback({ success: false, error: 'Invalid move' });
        }

        // Broadcast move to all players for real-time update
        this.io.to(roomId).emit('move_made', {
          ...result,
          scores: this.getPlayerScores(room.gameState),
          combo: result.combo,
          bonusPoints: result.bonusPoints
        });

        callback({ success: true });
      } catch (error) {
        console.error('Error processing move:', error);
        callback({ success: false, error: error.message });
      }
    });
  }

  /**
   * Player pauses the game
   */
  handlePauseGame(socket) {
    socket.on('pause_game', (callback) => {
      try {
        const roomId = socket.playerData.roomId;
        const room = this.roomManager.getRoom(roomId);

        const success = room.gameState.pauseGame(socket.id);
        if (!success) {
          return callback({ success: false, error: 'Cannot pause game' });
        }

        const player = room.gameState.players.get(socket.id);
        this.botHandler.stopForRoom(roomId);

        // Notify all players
        this.io.to(roomId).emit('game_paused', {
          pausedBy: player.name,
          pauserId: socket.id,
          gameState: room.gameState.toJSON()
        });

        callback({ success: true });
      } catch (error) {
        callback({ success: false, error: error.message });
      }
    });
  }

  /**
   * Player resumes the game
   */
  handleResumeGame(socket) {
    socket.on('resume_game', (callback) => {
      try {
        const roomId = socket.playerData.roomId;
        const room = this.roomManager.getRoom(roomId);

        const success = room.gameState.resumeGame(socket.id);
        if (!success) {
          return callback({ success: false, error: 'Cannot resume game' });
        }

        const player = room.gameState.players.get(socket.id);

        if (room.gameState.isSinglePlayer) {
          this.botHandler.startForRoom(roomId);
        }

        // Notify all players
        this.io.to(roomId).emit('game_resumed', {
          resumedBy: player.name,
          gameState: room.gameState.toJSON()
        });

        callback({ success: true });
      } catch (error) {
        callback({ success: false, error: error.message });
      }

    });
  }

  /**
   * Player quits the game
   */
  handleQuitGame(socket, roomHandlers) {
    socket.on('quit_game', () => {
      roomHandlers.handlePlayerLeave(socket);
    });
  }

  /**
   * Start game timer loop
   * Updates every 100ms and broadcasts to all players
   */
  startGameTimer(roomId) {
    const timerInterval = setInterval(() => {
      const room = this.roomManager.getRoom(roomId);
      if (!room) {
        clearInterval(timerInterval);
        return;
      }

      const gameState = room.gameState;

      // Only update timer if game is playing
      if (gameState.status === GAME_STATUS.PLAYING) {
        const remainingTime = gameState.getRemainingTime();

        // Broadcast timer update
        this.io.to(roomId).emit('timer_update', {
          remainingTime: Math.ceil(remainingTime)
        });

        // Check if time is up
        if (gameState.isTimeUp()) {
          gameState.endGame();

          const endData = {
            gameState: gameState.toJSON(),
            winner: gameState.winner
          };

          this.botHandler.stopForRoom(roomId);

          this.io.to(roomId).emit('game_ended', endData);

          clearInterval(timerInterval);
        }
      }

      // Stop timer if game is finished
      if (gameState.status === GAME_STATUS.FINISHED) {
        clearInterval(timerInterval);
      }
    }, 100); // Update every 100ms for smooth countdown
  }

  /**
   * Handle play again / rematch request
   */
  handlePlayAgain(socket) {
    socket.on('play_again', (callback) => {
      try {
        const roomId = socket.playerData.roomId;
        if (!roomId) {
          return callback({ success: false, error: 'Not in a room' });
        }

        const room = this.roomManager.getRoom(roomId);
        if (!room) {
          return callback({ success: false, error: 'Room not found' });
        }

        // Initialize rematch tracking if not exists
        if (!room.rematchReady) {
          room.rematchReady = new Set();
        }

        // Add player to ready list
        room.rematchReady.add(socket.id);

        const players = Array.from(room.gameState.players.values());

        //const humanPlayers = players.filter(p => !p.isNPC);
        const botPlayers = players.filter(p => p.isNPC);

        const totalPlayers = room.gameState.players.size;
        let readyPlayers = room.rematchReady.size + botPlayers.length;

        this.io.to(roomId).emit('rematch_status', {
          readyPlayers,
          totalPlayers,
          playersReady: Array.from(room.rematchReady)
        });

        callback({ success: true });

        // If all players are ready, start countdown
        if (readyPlayers === totalPlayers && totalPlayers >= 2) {
          this.startRematchCountdown(roomId);
        }
      } catch (error) {
        console.error('Error handling play again:', error);
        callback({ success: false, error: error.message });
      }
    });
  }

  /**
   * Start rematch countdown (5 seconds)
   */
  startRematchCountdown(roomId) {
    const room = this.roomManager.getRoom(roomId);
    if (!room) return;

    let countdown = 5;

    // Notify players countdown started
    this.io.to(roomId).emit('rematch_countdown', { countdown });

    const countdownInterval = setInterval(() => {
      countdown--;

      if (countdown > 0) {
        this.io.to(roomId).emit('rematch_countdown', { countdown });
      } else {
        clearInterval(countdownInterval);

        // Save player information from old game state before resetting
        const playersToReAdd = Array.from(room.gameState.players.values()).map(p => ({
          id: p.id,
          name: p.name,
          isNPC: p.isNPC,
          level: p.level || null
        }));

        // Reset game state for rematch
        const wasSinglePlayer = room.gameState.isSinglePlayer;
        const botsConfig = room.gameState.npcConfig;

        room.gameState = new GameState({
          isSinglePlayer: wasSinglePlayer
        });

        room.gameState.npcConfig = botsConfig;

        // Re-add all players
        playersToReAdd.forEach(player => {
          room.gameState.addPlayer({
            id: player.id,
            name: player.name,
            isNPC: player.isNPC,
            level: player.level
          });
        });

        // Clear rematch ready
        room.rematchReady.clear();

        // Start the new game
        room.gameState.startGame();

        if (room.gameState.isSinglePlayer) {
  this.botHandler.startForRoom(roomId);
}

        // Notify all players
        this.io.to(roomId).emit('game_started', {
          gameState: room.gameState.toJSON()
        });

        // Start game timer
        this.startGameTimer(roomId);
      }
    }, 1000);
  }

  /**
   * Get player scores in readable format
   */
  getPlayerScores(gameState) {
    const scores = {};
    gameState.players.forEach(player => {
      scores[player.id] = {
        name: player.name,
        color: player.color,
        score: player.score
      };
    });
    return scores;
  }
}
