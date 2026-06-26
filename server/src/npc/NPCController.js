import { GameEngine } from '../core/GameEngine.js';


export class NPCPlayer {
  constructor(config = {}) {
    this.id = config.id;
    this.name = config.name;
    this.level = config.level;
    this.color = config.color;
    this.isNPC = true;


    this.speed = config.speed;
    this.strategy = config.strategy;

    this.reactionTime = this.getReactionTime();
  }


  getReactionTime() {
    switch (this.speed) {
      case 'slow':
        return 1400 + Math.random() * 800;
      case 'fast':
        return 300 + Math.random() * 300;
      case 'normal':
      default:
        return 800 + Math.random() * 500;
    }
  }

  

  decideMove(board) {
    return GameEngine.evaluateBestMove(
      board,
      this.color,
      this.level,
      this.strategy
    );
  }

}
