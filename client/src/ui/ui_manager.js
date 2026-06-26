import { JoinScreen } from "../screens/joinScreen.js";
import { WaitingScreen } from "../screens/waitingScreen.js";
import { GameScreen } from "../screens/gameScreen.js";
import { GameOverScreen } from "../screens/gameOver.js";

export class UIManager {
  constructor(gameClient, store, containerId = "app") {
    this.gameClient = gameClient;
    this.store = store;

    let root = document.getElementById(containerId);
    if (!root) {
      root = document.createElement("div");
      root.id = containerId;
      document.body.appendChild(root);
    }

    this.app = root;
    this.currentScreen = null;
  }

  clear() {
    this.app.innerHTML = "";
    this.currentScreen?.unmount?.();
  }

  showJoinScreen() {
    this.clear();
    this.currentScreen = new JoinScreen(this.gameClient, this);
    this.currentScreen.mount(this.app);
  }

  showWaitingRoom(playerName, isHost, roomId) {
    this.clear();
    this.currentScreen = new WaitingScreen(
      this.store,
      playerName,
      isHost,
      roomId,
      this.gameClient,
      this
    );
    this.currentScreen.mount(this.app);
  }

  showGameScreen() {
    this.clear();

    this.currentScreen = new GameScreen(this.store, this.gameClient);
    this.currentScreen.mount(this.app);

    this.gameClient.setHandlers({
      onPaused: (data) => {
        const notification = document.getElementById("pause-notification");
        const msg = document.getElementById("pause-message");
        const pauseBtn = document.getElementById("pause-btn");

        if (msg) {
          msg.innerHTML = data?.pausedBy ? `Game paused by <span class="paused-by">${data.pausedBy}</span>` : "Game paused";
        }
        if (notification) notification.classList.remove("hidden");

        // Change button to Resume only for the player who paused
        const currentPlayerId = this.gameClient.socket.getPlayerId();
        if (pauseBtn && data?.pauserId === currentPlayerId) {
          pauseBtn.textContent = "Resume";
        }
      },
      onResumed: (data) => {
        const notification = document.getElementById("pause-notification");
        const pauseBtn = document.getElementById("pause-btn");

        if (notification) notification.classList.add("hidden");
        if (pauseBtn) pauseBtn.textContent = "Pause";
      },
      onOver: (data) => {
        console.log("=== UI MANAGER onOver called ===");
        console.log("Showing game over with data:", data);
        this.showGameOver(data);
      },

    });

  }


  showGameOver(data) {
    console.log("=== SHOW GAME OVER ===");
    console.log("Data received:", data);
    this.clear();
    console.log("Creating GameOverScreen...");
    this.currentScreen = new GameOverScreen(this.gameClient, this);
    console.log("Mounting GameOverScreen...");
    this.currentScreen.mount(this.app);
    console.log("Rendering GameOverScreen with data...");
    this.currentScreen.render(data);
    console.log("GameOverScreen rendered successfully");
  }
}
