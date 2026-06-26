import SFX from "../sounds/soundClass";
import showToast from "../utils/toast.js";

export class GameClient {
  constructor(socketManager, store) {
    this.socket = socketManager;
    this.store = store;

    this.onPaused = null;
    this.onResumed = null;
    this.onOver = null;
  }

  setHandlers({ onPaused, onResumed, onOver } = {}) {
    this.onPaused = onPaused ?? null;
    this.onResumed = onResumed ?? null;
    this.onOver = onOver ?? null;
  }

  init() {
    this.socket.on("player_joined", (payload) => {
      console.log("Player joined:", payload);
      if (payload?.gameState) {
        this.store.setState(payload.gameState);
      }
    });

    this.socket.on("game_started", (payload) => {
      console.log("Game started:", payload);
      SFX.play('start');
      this.store.setState(payload.gameState);
    });

    this.socket.on("move_made", (data) => {
      console.log("Move made:", data);
      this.onMovePatch?.(data);

      const currentState = this.store.state;
      if (currentState && data.scores) {
        const updatedPlayers = currentState.players.map((p) => ({
          ...p,
          score: data.scores[p.id]?.score ?? p.score,
        }));

        this.store.setState({ ...currentState, players: updatedPlayers });
      }

      // Update combo display if available
      if (data.combo && data.playerId === this.socket.getPlayerId()) {
        this.updateComboDisplay?.(data.combo, data.bonusPoints);
      }
    });

    this.socket.on("timer_update", (data) => {
      // Server sends { remainingTime: number }
      this.store.setState({ remainingTime: data.remainingTime });
    });

    this.socket.on("game_paused", (data) => {
      console.log("Game paused");
      SFX.play('pause');
      this.onPaused?.(data);
    });

    this.socket.on("game_resumed", (data) => {
      console.log("Game resumed")
      SFX.play('resume');
      this.onResumed?.(data);
    });

    this.socket.on("player_left", (data) => {
      console.log("Player left", data);
      this.store.setState(data.gameState);
      SFX.play('quit');
      showToast(`${data.playerName} left the game`);
    });

    this.socket.on("game_ended", (data) => {
      console.log("=== GAME ENDED EVENT RECEIVED ===");
      console.log("Game over data:", data);
      console.log("onOver callback exists?", !!this.onOver);
      SFX.play('win');
      if (this.onOver) {
        console.log("Calling onOver with data:", data);
        this.onOver(data);
      } else {
        console.error("onOver callback is not set!");
      }
      this.store.setState(data.gameState);
    });

  }

  setMovePatchHandler(fn) {
    this.onMovePatch = fn;
  }

  setComboDisplayHandler(fn) {
    this.updateComboDisplay = fn;
  }

  createRoom(playerName, callback) {
    this.socket.emit("create_room", { playerName }, (res) => {
      callback?.(res);
      console.log(res);
      if (res?.success && res?.gameState) this.store.setState(res.gameState);
    });
  }

  joinRoom(playerName, roomId, data) {
    this.socket.emit("join_room", { playerName, roomId }, (res) => {
      data?.(res);
      console.log(res);
      if (res?.success && res?.gameState) this.store.setState(res.gameState);
    });
  }



  startGame(callback) {
    this.socket.emit("start_game", callback);
  }

  startSingleGame(botsConfig, callback) {
    this.socket.emit(
      "start_game_single",
      { bots: botsConfig },
      callback
    );
  }

  sendMove(x, y, callback) {
    this.socket.emit("player_move", { x, y }, callback);
  }

  pauseGame(callback) {
    this.socket.emit("pause_game", callback);
  }

  resumeGame(callback) {
    this.socket.emit("resume_game", callback);
  }

  quitRoom(callback) {
    this.socket.emit("quit_game", callback);
  }

  playAgain(callback) {
    this.socket.emit("play_again", callback);
  }

}
