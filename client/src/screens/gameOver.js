import showToast from "../utils/toast.js";
import { CreateEl } from "./createNode.js";

export class GameOverScreen {
  constructor(gameClient, uiManager) {
    this.gameClient = gameClient;
    this.uiManager = uiManager;

    this.root = null;
    this.winnerDisplay = null;
    this.finalScores = null;
    this.playAgainBtn = null;
    this.statusMessage = null;

    this._onPlayAgain = this._onPlayAgain.bind(this);
    this.setupRematchListeners();
  }

  setupRematchListeners() {
    // Listen for rematch status updates
    this.gameClient.socket.on('rematch_status', (data) => {
      this.updateRematchStatus(data);
    });

    // Listen for countdown
    this.gameClient.socket.on('rematch_countdown', (data) => {
      this.updateCountdown(data.countdown);
    });

    // When game starts after rematch, transition to game screen (use .once to auto-unregister)
    this.gameClient.socket.once('game_started', () => {
      console.log('Rematch started, transitioning to game screen');
      this.uiManager.showGameScreen();
    });
  }

  mount(parent) {
    // Status message for rematch
    this.statusMessage = CreateEl("p", {
      id: "rematch-status",
      style: "text-align: center; color: #6cf; font-size: 18px; margin: 16px 0;"
    }, "");

    // build UI once
    this.winnerDisplay = CreateEl("div", { id: "winner-display" });
    this.finalScores = CreateEl("div", { id: "final-scores" });

    this.playAgainBtn = CreateEl(
      "button",
      { id: "play-again-btn", type: "button" },
      "Play Again"
    );

    this.startOverBtn = CreateEl(
      "button",
      { id: "start-over-btn", type: "button" },
      "New game"
    );

    this.playAgainBtn.addEventListener("click", (e) => {
      if (this.startOverBtn) {
        this.startOverBtn.disabled = true;
      }

      this._onPlayAgain(e);
    });

    this.startOverBtn.onclick = () => {
      window.location.reload()
    };

    this.root = CreateEl(
      "div",
      { id: "game-over-screen", class: "screen" },
      CreateEl(
        "div",
        { class: "container" },
        CreateEl("h1", {}, "Game Over!"),
        this.winnerDisplay,
        this.finalScores,
        this.statusMessage,
        this.playAgainBtn,
        this.startOverBtn
      )
    );

    parent.appendChild(this.root);
  }

  unmount() {
    this.playAgainBtn?.removeEventListener("click", this._onPlayAgain);
    this.root?.remove();

    this.root = null;
    this.winnerDisplay = null;
    this.finalScores = null;
    this.playAgainBtn = null;
    this.statusMessage = null;
  }

  render(data) {
    if (!this.winnerDisplay || !this.finalScores) return;

    console.log('GameOver render data:', data);

    // clear previous
    this.winnerDisplay.innerHTML = "";
    this.finalScores.innerHTML = "";

    // winner - check both data.winner and data.gameState.winner
    const winners = Array.isArray(data?.winner)
      ? data.winner
      : (Array.isArray(data?.gameState?.winner) ? data.gameState.winner : []);

    if (winners.length > 0) {
      const names = winners.map((w) => w?.name).filter(Boolean).join(", ");
      this.winnerDisplay.appendChild(
        CreateEl("h2", {}, `🏆 Winner: ${names} 🏆`)
      );
    } else {
      this.winnerDisplay.appendChild(CreateEl("h2", {}, "Draw!"));
    }

    // scores
    this.finalScores.appendChild(CreateEl("h3", {}, "Final Scores:"));

    const players = data?.gameState?.players;
    if (Array.isArray(players)) {
      players.forEach((player) => {
        const color = player?.color ?? "neutral";
        const name = player?.name ?? "Unknown";
        const score = player?.score ?? 0;

        this.finalScores.appendChild(
          CreateEl(
            "div",
            { class: `player-item player-${color}` },
            `${name}: ${score}`
          )
        );
      });
    }

    // Reset status message
    if (this.statusMessage) {
      this.statusMessage.textContent = "";
    }
  }

  _onPlayAgain() {
    // Disable button to prevent multiple clicks
    if (this.playAgainBtn) {
      this.playAgainBtn.disabled = true;
      this.playAgainBtn.textContent = "Waiting...";
    }

    // Send play again request
    this.gameClient.playAgain((res) => {
      if (!res?.success) {
        console.error("Play again failed:", res?.error);
        // Re-enable button on error
        if (this.playAgainBtn) {
          this.playAgainBtn.disabled = false;
          this.playAgainBtn.textContent = "Play Again";
        }
      }
    });
  }

  updateRematchStatus(data) {
    if (!this.statusMessage) return;

    const { readyPlayers, totalPlayers } = data;

    if (readyPlayers === totalPlayers && readyPlayers === 1) {
      // Clear timer if it was running, since we are now alone
      if (this.waitingTimer) { clearTimeout(this.waitingTimer); this.waitingTimer = null; }

      this.startOverBtn.disabled = false;
      this.statusMessage.textContent = "All players left! You can start a new game!";
      this.playAgainBtn.disabled = true;

    } else if (readyPlayers === totalPlayers) {
      // Clear timer because the game is starting!
      if (this.waitingTimer) {
        clearTimeout(this.waitingTimer);
        this.waitingTimer = null;
      }

      this.statusMessage.textContent = "All players ready! Starting soon...";
      this.statusMessage.style.color = "#0f0";

    } else {
      this.statusMessage.textContent = `Waiting for players (${readyPlayers}/${totalPlayers} ready)`;
      this.statusMessage.style.color = "#6cf";

      // START THE TIMER: Only if one isn't already running
      this.statusMessage.textContent = `Waiting for players (${readyPlayers}/${totalPlayers} ready)`;

      if (!this.waitingTimer) {
        let count = 30;

        this.waitingTimer = setInterval(() => {
          count--;

          // Update the UI message
          this.statusMessage.textContent = `Waiting for players ... Reloading in ${count}s`;

          if (count <= 0) {
            clearInterval(this.waitingTimer);
            this.waitingTimer = null;

            this.statusMessage.textContent = "Reloading...";
            setTimeout(() => {
              window.location.reload();
            }, 1000);
          }
        }, 1000);
      }
    }
  }

  updateCountdown(countdown) {
    if (!this.statusMessage) return;

    this.statusMessage.textContent = `Game starting in ${countdown}...`;
    this.statusMessage.style.color = "#ffd93d";
    this.statusMessage.style.fontSize = "24px";
    this.statusMessage.style.fontWeight = "bold";
  }
}
