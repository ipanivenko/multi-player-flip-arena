import showWarning from "../utils/warning.js";
import { CreateEl } from "./createNode.js";


export class WaitingScreen {
  constructor(store, playerName, isHost, roomId, gameClient, uiManager) {
    this.store = store;
    this.playerName = playerName;
    this.isHost = isHost;
    this.roomId = roomId;
    this.uiManager = uiManager;
    this.gameClient = gameClient;

    this.startBtn = null;
    this.inviteInput = null;
    this.copyBtn = null;
    this.copyStatus = null;
  }

  mount(root) {
    this.root = CreateEl(
      "div",
      { class: "screen  waiting-screen" },
      CreateEl(
        "div",
        { class: "container" },
        // Title
        CreateEl("h1", { class: "game-title" }, "Flip-Arena"),

        // Greeting
        CreateEl("h2", { class: "greeting" }, `Hello, ${this.playerName}`),
        CreateEl("h3", { class: "status" }, "Waiting for players..."),

        // Invite section (host only)
        ...(this.isHost
          ? [
            CreateEl("h3", { class: "section-title" }, "Room ID"),
            CreateEl(
              "div",
              { class: "invite-box" },
              (this.inviteInput = CreateEl("input", {
                id: "invite-room",
                type: "text",
                readOnly: true,
                value: this.roomId || "",
              })),
              (this.copyBtn = CreateEl(
                "button",
                { id: "copy-invite-btn", type: "button" },
                "Copy"
              )),
              (this.copyStatus = CreateEl("span", { id: "copy-status" }, ""))
            ),
          ]
          : []),

        // Player list
        (this.playerList = CreateEl(
          "div",
          { class: "player-list" },
          CreateEl("h3", { class: "section-title" }, "Players")
        )),

        // Start button (host only, initially hidden)
        (this.startBtn = CreateEl(
          "button",
          { id: "start-game-btn", class: "primary hidden" },
          "Start Game"
        ))
      )
    );

    root.appendChild(this.root);
    this.bindEvents();


    this.unsubscribe = this.store.subscribe((state) => {
      this.render(state);
    });

  }

  render(gameState) {
    const players = gameState?.players ?? [];

    this.playerList.replaceChildren(CreateEl("h3", {}, "Players:"));
    for (const p of players) {
      const row = CreateEl(
        "div",
        {
          class: `player-item player-${p.color ?? "default"}`,
        },
        p.name
      );
      this.playerList.appendChild(row);
    }

    if (this.isHost && players.length >= 2) {
      this.startBtn.classList.remove("hidden"); // Show button
      this.startBtn.disabled = false; // Enable button
    }

    if (gameState?.status === "playing") {
      this.uiManager.showGameScreen();
    }

  }

  bindEvents() {
    // Copy invite roomId (host only)
    this.copyBtn?.addEventListener("click", async () => {
      const text = String(this.roomId || "");
      if (!text) return;

      try {
        await navigator.clipboard.writeText(text);
        this.copyStatus.textContent = "✅ Copied";
      } catch {
        showWarning("Copy failed. Select the text and copy manually.");
      }

      setTimeout(() => {
        if (this.copyStatus) this.copyStatus.textContent = "";
      }, 1200);
    });

    this.startBtn.addEventListener("click", () => {
      this.gameClient.startGame((res) => {
        console.log(res); 
        if (!res?.success) {
          alert(res?.error || "Failed to start the game");
          return;
        }
      });
    });
  }

  unmount() {
    this.unsubscribe?.();
    this.root?.remove();
  }
}
