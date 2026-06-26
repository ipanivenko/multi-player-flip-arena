/**
 * GameState.js
 *
 * Manages the state of a single game session.
 * Works for both multiplayer (Assignment 1) and single-player with NPCs (Assignment 2).
 *
 * The state includes:
 * - Players (real or NPC)
 * - Board configuration
 * - Game status (waiting, playing, paused, finished)
 * - Timer
 * - Scores
 */

import { GameEngine } from './GameEngine.js';
import { v4 as uuidv4 } from 'uuid';

export const GAME_STATUS = {
  WAITING: 'waiting',     // Waiting for players to join
  PLAYING: 'playing',     // Game in progress
  PAUSED: 'paused',       // Game paused
  FINISHED: 'finished'    // Game ended
};

export const PLAYER_COLORS = ['yellow', 'red', 'blue', 'green'];

export class GameState {
  constructor(config = {}) {
    this.id = uuidv4();
    this.boardWidth = config.boardWidth || 12;
    this.boardHeight = config.boardHeight || 12;
    this.gameDuration = config.gameDuration || 30; // seconds

    this.board = GameEngine.createBoard(this.boardWidth, this.boardHeight);
    this.players = new Map(); // playerId -> Player object
    this.status = GAME_STATUS.WAITING;
    this.startTime = null;
    this.pausedTime = null;
    this.pausedBy = null;
    this.winner = null;

    // Combo system
    this.lastMoveTime = new Map(); // playerId -> timestamp
    this.combos = new Map(); // playerId -> combo count
    this.comboTimeWindow = 3000; // 3 seconds

    // FOR ASSIGNMENT 2: Single-player mode flag
    this.isSinglePlayer = config.isSinglePlayer || false;
    this.npcPlayers = []; // Will store NPC configurations
    this.isRunning = false;
  }

  /**
   * Add a player to the game
   * @param {Object} player - Player object { id, name, color, isNPC }
   * @returns {boolean} Success status
   */
  addPlayer(player) {
    if (this.players.size >= 4) {
      return false; // Max 4 players
    }

    if (this.status !== GAME_STATUS.WAITING) {
      return false; // Can't join after game started
    }

    // Check if name is unique
    const existingNames = Array.from(this.players.values()).map(p => p.name);
    if (existingNames.includes(player.name)) {
      return false;
    }

    // Assign color
    const usedColors = Array.from(this.players.values()).map(p => p.color);
    const availableColors = PLAYER_COLORS.filter(c => !usedColors.includes(c));

    if (availableColors.length === 0) {
      return false;
    }

    player.color = availableColors[0];
    player.score = 0;
    player.isNPC = player.isNPC || false; // FOR ASSIGNMENT 2

    this.players.set(player.id, player);
    return true;
  }

  /**
   * Remove a player from the game
   * @param {string} playerId
   * @returns {boolean} Success status
   */
  removePlayer(playerId) {
    return this.players.delete(playerId);
  }

  /**
   * Start the game
   * @returns {boolean} Success status
   */
  startGame() {
    if (this.players.size < 2 || this.players.size > 4) {
      return false; // Need 2-4 players
    }

    if (this.status !== GAME_STATUS.WAITING) {
      return false;
    }

    this.status = GAME_STATUS.PLAYING;
    this.isRunning = true;
    this.startTime = Date.now();
    return true;
  }

  /**
   * Process a player move
   * @param {string} playerId
   * @param {number} x
   * @param {number} y
   * @returns {Object|null} Move result or null if invalid
   */
  processMove(playerId, x, y) {
    if (this.status !== GAME_STATUS.PLAYING) {
      return null;
    }

    const player = this.players.get(playerId);
    if (!player) {
      return null;
    }

    // Check for combo
    const now = Date.now();
    const lastMove = this.lastMoveTime.get(playerId) || 0;
    const isCombo = (now - lastMove) < this.comboTimeWindow;

    if (isCombo) {
      const currentCombo = this.combos.get(playerId) || 0;
      this.combos.set(playerId, currentCombo + 1);
    } else {
      this.combos.set(playerId, 1);
    }

    this.lastMoveTime.set(playerId, now);

    const result = GameEngine.processMove(this.board, x, y, player.color);
    this.board = result.board;

    // Calculate bonus points from combo
    const combo = this.combos.get(playerId);
    let bonusPoints = 0;
    if (combo >= 3) {
      // Award bonus points: 10% per combo level
      bonusPoints = Math.floor(result.changedCells.length * combo * 0.1);
    }

    // Update base scores
    this.updateScores();

    // Add bonus points
    if (bonusPoints > 0) {
      player.score += bonusPoints;
    }

    return {
      playerId,
      playerColor: player.color,
      x,
      y,
      changedCells: result.changedCells,
      combo: combo,
      bonusPoints: bonusPoints
    };
  }

  /**
   * Update all player scores
   */
  updateScores() {
    const playerColors = Array.from(this.players.values()).map(p => p.color);
    const scores = GameEngine.calculateScores(this.board, playerColors);

    this.players.forEach(player => {
      player.score = scores[player.color] || 0;
    });
  }

  /**
   * Pause the game
   * @param {string} playerId - Who paused
   * @returns {boolean} Success status
   */
  pauseGame(playerId) {
    if (this.status !== GAME_STATUS.PLAYING) {
      return false;
    }

    // FOR ASSIGNMENT 2: NPCs cannot pause
    const player = this.players.get(playerId);
    if (player && player.isNPC) {
      return false;
    }

    this.status = GAME_STATUS.PAUSED;
    this.isRunning = false;
    this.pausedTime = Date.now();
    this.pausedBy = playerId;

    // Reset all combos when paused
    this.combos.clear();
    this.lastMoveTime.clear();

    return true;
  }

  /**
   * Resume the game
   * @param {string} playerId - Who resumed
   * @returns {boolean} Success status
   */
  resumeGame(playerId) {
    if (this.status !== GAME_STATUS.PAUSED) {
      return false;
    }

    // Only the player who paused can resume
    if (this.pausedBy !== playerId) {
      return false;
    }

    // Adjust start time to account for pause duration
    const pauseDuration = Date.now() - this.pausedTime;
    this.startTime += pauseDuration;

    this.status = GAME_STATUS.PLAYING;
    this.isRunning = true;
    this.pausedTime = null;
    this.pausedBy = null;
    return true;
  }

  /**
   * Get remaining time in seconds
   * @returns {number} Seconds remaining
   */
  getRemainingTime() {
    if (this.status === GAME_STATUS.WAITING || !this.startTime) {
      return this.gameDuration;
    }

    if (this.status === GAME_STATUS.PAUSED) {
      const elapsed = (this.pausedTime - this.startTime) / 1000;
      return Math.max(0, this.gameDuration - elapsed);
    }

    const elapsed = (Date.now() - this.startTime) / 1000;
    return Math.max(0, this.gameDuration - elapsed);
  }

  /**
   * Check if game time is up
   * @returns {boolean}
   */
  isTimeUp() {
    return this.getRemainingTime() <= 0;
  }

  /**
   * End the game and determine winner
   */
  endGame() {
    if (this.status === GAME_STATUS.FINISHED) {
      return;
    }

    this.status = GAME_STATUS.FINISHED;
    this.isRunning = false;
    this.updateScores();

    const scores = {};
    this.players.forEach(player => {
      scores[player.color] = player.score;
    });

    const winners = GameEngine.determineWinners(scores);
    this.winner = winners.map(color =>
      Array.from(this.players.values()).find(p => p.color === color)
    );
  }

  /**
   * Get serializable game state for clients
   * @returns {Object}
   */
  toJSON() {
    return {
      id: this.id,
      board: this.board,
      players: Array.from(this.players.values()).map(p => ({
        id: p.id,
        name: p.name,
        color: p.color,
        score: p.score,
        isNPC: p.isNPC
      })),
      status: this.status,
      remainingTime: this.getRemainingTime(),
      pausedBy: this.pausedBy,
      winner: this.winner,
      isSinglePlayer: this.isSinglePlayer
    };
  }

  // ========== ASSIGNMENT 2 METHODS (STUBS) ==========

  /**
   * STUB: Add NPC players to the game
   * @param {number} count - Number of NPCs (1-3)
   * @param {Array} npcConfigs - NPC configurations
   */
  addNPCs(count, npcConfigs = []) {
    // TODO: Assignment 2 - Implement NPC addition logic
    // This will create virtual opponents with specified difficulty levels
  }

  /**
   * STUB: Get NPC move for current game state
   * @param {string} npcId - NPC player ID
   * @returns {Object|null} { x, y } or null
   */
  getNPCMove(npcId) {
    // TODO: Assignment 2 - Use GameEngine.evaluateBestMove()
    // This will be called periodically to simulate NPC actions
    return null;
  }
}
