/**
 * GameEngine.js
 *
 * Pure game logic - NO networking code here!
 * This separation allows us to:
 * 1. Reuse the same logic for multiplayer (Assignment 1)
 * 2. Reuse the same logic for NPC mode (Assignment 2)
 * 3. Run NPC calculations locally without network overhead
 *
 * The engine is stateless - it receives game state and returns new state.
 * This makes it easy to simulate NPC moves in the future.
 */

export class GameEngine {
  /**
   * Creates a new game board
   * @param {number} width - Board width (12 or 15 recommended)
   * @param {number} height - Board height
   * @returns {Array<Array<string>>} 2D array representing the board
   */
  static createBoard(width = 12, height = 12) {
    return Array(height).fill(null).map(() =>
      Array(width).fill('neutral')
    );
  }

  /**
   * Process a player's click/move
   * @param {Array<Array<string>>} board - Current board state
   * @param {number} x - Column index
   * @param {number} y - Row index
   * @param {string} playerColor - Player's color (yellow, red, blue, green)
   * @returns {Object} { board: newBoard, changedCells: [...] }
   */
  static processMove(board, x, y, playerColor) {
    const height = board.length;
    const width = board[0].length;
    const newBoard = board.map(row => [...row]); // Deep copy
    const changedCells = [];

    // Validate coordinates
    if (x < 0 || x >= width || y < 0 || y >= height) {
      return { board, changedCells };
    }

    // Define adjacent cells (top, bottom, left, right)
    const adjacent = [
      { x: x, y: y - 1 }, // top
      { x: x, y: y + 1 }, // bottom
      { x: x - 1, y: y }, // left
      { x: x + 1, y: y }  // right
    ];

    // Process each adjacent cell
    adjacent.forEach(({ x: adjX, y: adjY }) => {
      // Check bounds
      if (adjX >= 0 && adjX < width && adjY >= 0 && adjY < height) {
        const currentColor = newBoard[adjY][adjX];

        // Game rule: if already player's color -> neutral, else -> player's color
        const newColor = currentColor === playerColor ? 'neutral' : playerColor;

        if (newColor !== currentColor) {
          newBoard[adjY][adjX] = newColor;
          changedCells.push({ x: adjX, y: adjY, oldColor: currentColor, newColor });
        }
      }
    });

    return { board: newBoard, changedCells };
  }

  /**
   * Calculate scores for all players
   * @param {Array<Array<string>>} board - Current board state
   * @param {Array<string>} playerColors - Array of player colors
   * @returns {Object} { yellow: count, red: count, ... }
   */
  static calculateScores(board, playerColors) {
    const scores = {};
    playerColors.forEach(color => scores[color] = 0);
    scores.neutral = 0;

    board.forEach(row => {
      row.forEach(cell => {
        if (scores.hasOwnProperty(cell)) {
          scores[cell]++;
        }
      });
    });

    return scores;
  }


  static determineWinners(scores) {
    const playerScores = Object.entries(scores)
      .filter(([color]) => color !== 'neutral')
      .sort(([, a], [, b]) => b - a);

    if (playerScores.length === 0) return [];

    const maxScore = playerScores[0][1];
    return playerScores
      .filter(([, score]) => score === maxScore)
      .map(([color]) => color);
  }

  static evaluateBestMove(board, npcColor, difficulty, strategy) {
    const height = board.length;
    const width = board[0].length;

    // EASY: Completely random click (no logic, highest speed/chaos)
    if (difficulty === 'easy') {
      return {
        x: Math.floor(Math.random() * width),
        y: Math.floor(Math.random() * height)
      };
    }

    const allMoves = [];
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const score = this.evaluateMoveEffectiveness(board, x, y, npcColor, strategy);
        allMoves.push({ x, y, score });
      }
    }

    let candidates = [];

    switch (difficulty) {
      case 'medium':
        // Picks randomly from any move that has a positive impact.
        candidates = allMoves.filter(m => m.score > 0);
        break;

      case 'hard':
        // Strictly filters for the move(s) with the highest score.
        const maxScore = Math.max(...allMoves.map(m => m.score));
        candidates = allMoves.filter(m => m.score === maxScore);
        break;
    }

    // Fallback: If no "good" moves exist for Medium/Hard, pick a random spot
    return candidates.length > 0
      ? candidates[Math.floor(Math.random() * candidates.length)]
      : { x: Math.floor(Math.random() * width), y: Math.floor(Math.random() * height) };
  }

  static evaluateMoveEffectiveness(board, x, y, playerColor, strategy = 'balanced') {
    const { changedCells } = this.processMove(board, x, y, playerColor);

    // Strategy Weights: [Gain Weight, Loss Penalty]
    const weights = {
      balanced: { gain: 1.0, loss: 1.0 },
      aggressive: { gain: 2.0, loss: 0.5 }, // Values attacking > safety
      defensive: { gain: 0.5, loss: 2.0 }  // Values safety > attacking
    };

    const w = weights[strategy] || weights.balanced;
    let score = 0;

    for (const cell of changedCells) {
      if (cell.newColor === playerColor) score += w.gain;
      if (cell.oldColor === playerColor) score -= w.loss;
    }

    return score;
  }
}
