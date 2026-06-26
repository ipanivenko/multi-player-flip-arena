import { CreateEl } from "./createNode.js";
import { GameBoard } from "../game/gameBoard.js";
import showWarning from "../utils/warning.js";

export class GameScreen {
  constructor(store, gameClient) {
    this.store = store;
    this.unsubscribe = null;
    this.gameClient = gameClient;
  }

  mount(root) {
    this.gameBoard = new GameBoard();

    this.root = CreateEl(
      "div",
      { id: "game-screen", class: "screen" },

      // HUD
      CreateEl("div", {},),
      CreateEl(
        "div",
        { id: "hud" },
        CreateEl(
          "div",
          { id: "timer" },
          "Time: ",
          CreateEl("span", { id: "time-remaining" })
        ),
        // Combo display
        (this.comboEl = CreateEl("div", { id: "combo-display", style: "display: none;" })),
        CreateEl(
          "div",
          { id: "scores-wrap" },
          CreateEl("span", { id: "scores-label" }, "Scores"),
          (this.scoresEl = CreateEl("div", { id: "scores" }))
        ),
        CreateEl(
          "div",
          { id: "game-controls" },
          (this.pauseBtn = CreateEl("button", { id: "pause-btn" }, "Pause")),
          (this.quitBtn = CreateEl("button", { id: "quit-btn" }, "Quit"))
        )
      ),

      // Game board container (empty for now)
      CreateEl("div", { class: "board-wrapper" },
        CreateEl("div", { id: "game-board" }),
      ),

      // Pause notification
      (this.pauseNotification = CreateEl(
        "div",
        { id: "pause-notification", class: "hidden" },
        CreateEl("p", { id: "pause-message" }, "")
      )),

      // Create the Quit Modal (Hidden by default)
      (this.quitModal = CreateEl(
        "div",
        { class: "modal hidden" },
        CreateEl("div", { class: "modal-content" },
          CreateEl("h3", {}, "Quit Game?"),
          CreateEl("p", {}, "The room will continue for other players."),
          (this.confirmQuitBtn = CreateEl("button", { id: "confirm-quit" }, "Quit")),
          (this.cancelQuitBtn = CreateEl("button", { id: "cancel-quit" }, "Keep Playing"))
        )
      ))
    );



    // Append it to your main container (e.g., this.el)
    //this.el.appendChild(this.quitModal);

    root.appendChild(this.root);
    this.bindEvents();
    this.boardEl = this.root.querySelector("#game-board");
    this.timeEl = this.root.querySelector("#time-remaining");


    // send move (on click/confirm)
    this.gameBoard.setCellClick((x, y) => {
      const gs = this.store.state;
      if (!gs || gs.status !== "playing") return;

      this.gameClient.sendMove(x, y, (ack) => {
        if (!ack?.success) console.error("Move failed:", ack?.error);
      });
    });

    // handle pause/resume via P key
    this.gameBoard.setPauseToggle(() => {
      const isPaused = this.pauseBtn.textContent === "Resume";

      if (isPaused) {
        this.gameClient.resumeGame((res) => {
          if (!res?.success) {
            showWarning(res?.error || "Failed to resume the game");
          }
        });
      } else {
        this.gameClient.pauseGame((res) => {
          if (!res?.success) {
            showWarning(res?.error || "Failed to pause the game");
          }
        });
      }
    });

    // receive patch and apply to board
    this.gameClient.setMovePatchHandler((patch) => {
      this.gameBoard.applyMovePatch(patch);
    });

    // Update combo display
    this.gameClient.setComboDisplayHandler((combo, bonusPoints) => {
      if (this.comboEl) {
        if (combo >= 2) {
          this.comboEl.textContent = `Combo: ${combo}x` + (bonusPoints > 0 ? ` (+${bonusPoints})` : '');
          this.comboEl.style.display = 'block';
        } else {
          this.comboEl.style.display = 'none';
        }
      }
    });

    this.boardBuilt = false;
    this.unsubscribe = this.store.subscribe((gameState) => {
      this.render(gameState);

      if (!gameState) return;

      if (!this.boardBuilt) {
        this.gameBoard.initialize(gameState);
        this.boardBuilt = true;
      }
    });
  }

  render(gameState) {
    if (!gameState) return;


    const seconds = Math.ceil(Number(gameState.remainingTime) || 0);

    // We only update the DOM if the number shown is actually different
    if (this.timeEl && this.timeEl.textContent !== String(seconds)) {
      this.timeEl.textContent = String(Math.max(0, seconds));
    }

    const players = gameState.players ?? [];

    const scoreSignature = players
      .map(p => `${p.id}:${p.score}`)
      .join("|");


    if (this._lastScoreSignature !== scoreSignature) {
      this._lastScoreSignature = scoreSignature;
      this.updateScoreboardDOM(players);
    }
  }

  updateScoreboardDOM(players) {
    // If number of players changed, rebuild DOM
    if (this.scoresEl.children.length !== players.length) {
      this.scoresEl.replaceChildren();
      for (const p of players) {
        const scoreText = CreateEl("span", {}, `${p.name}: ${p.score}`);
        const row = CreateEl(
          "div",
          { class: "score-row", "data-player-id": p.id },
          CreateEl("span", {
            class: "player-color",
            style: `background:${p.color}`,
          }),
          scoreText
        );
        this.scoresEl.appendChild(row);
      }
    } else {
      // Just update score text (much faster!)
      players.forEach((p, index) => {
        const row = this.scoresEl.children[index];
        if (row && row.dataset.playerId === p.id) {
          const scoreText = row.querySelector('span:last-child');
          const newText = `${p.name}: ${p.score}`;
          if (scoreText && scoreText.textContent !== newText) {
            scoreText.textContent = newText;
          }
        }
      });
    }
  }

  bindEvents() {
    // Pause/Resume button
    this.pauseBtn.addEventListener("click", () => {
      const isPaused = this.pauseBtn.textContent === "Resume";

      if (isPaused) {
        this.gameClient.resumeGame((res) => {
          if (!res?.success) {
            showWarning(res?.error || "Failed to resume the game");
          }
        });
      } else {
        this.gameClient.pauseGame((res) => {
          if (!res?.success) {
            showWarning(res?.error || "Failed to pause the game");
          }
        });
      }
    });

    this.quitBtn.addEventListener("click", () => {
      this.quitModal.classList.remove("hidden");

      this.cancelQuitBtn.onclick = () => {
        this.quitModal.classList.add("hidden");
      };

      this.confirmQuitBtn.onclick = () => {
        this.quitModal.classList.add("hidden");
        console.log("Reloading...");
        window.location.reload();
        this.gameClient.quitRoom();
      };
    });
  }

  unmount() {
    this.unsubscribe?.();
    this.root?.remove();
  }
}


