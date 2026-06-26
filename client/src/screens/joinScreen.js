import { CreateEl } from "./createNode.js";
import showWarning from "../utils/warning.js";
import SFX from "../sounds/soundClass.js";

export class JoinScreen {
  constructor(gameClient, uiManager) {
    this.gameClient = gameClient;
    this.uiManager = uiManager;
  }

  mount(root) {
    this.root = CreateEl(
      "div",
      { id: "join-screen", class: "screen" },
      CreateEl(
        "div",
        { class: "container" },

        //Title
        CreateEl("h1", { class: "game-title" }, "Flip-Arena"),
        CreateEl("p", { class: "subtitle" }, "Fast • Real-Time • Tactical"),

        // Instructions panel
        CreateEl(
          "div",
          { class: "instructions-panel" },

          CreateEl("h2", {}, "How to Play"),

          CreateEl(
            "ul",
            {},
            CreateEl("li", {}, "⏱️ Game duration: 30 seconds (real-time)"),
            CreateEl("li", {}, "⚡ No turns — everyone plays at the same time"),
            CreateEl("li", {}, "🖱️ Click a cell to flip it"),
            CreateEl("li", {}, "➕ Click affects the cell and its up, down, left, right neighbors"),
            CreateEl("li", {}, "🎨 Neutral cells, or opponent color cells become the color of the player who clicks"),
            CreateEl("li", {}, "⚠️ Your own colored cells flip back to neutral"),
            CreateEl("li", {}, "🔥 Make quick clicks (< 3 sec) to build combos and earn bonus points!")
          ),

          CreateEl(
            "p",
            { class: "tip" },
            "🧠 Tip: Smart positioning + fast combos = victory!"
          )
        ),


        CreateEl(
          "div",
          { class: "menu" },
          CreateEl("h2", {}, "Join Game"),
          this.nameInput = CreateEl("input", {
            type: "text",
            id: "player-name",
            placeholder: "Enter your name",
            maxLength: 20,
          }),
          this.roomInput = CreateEl("input", {
            type: "text",
            id: "room-id",
            placeholder: "Room ID (optional for host)",
          }),
          this.createBtn = CreateEl("button", {}, "Create Room (Host)"),
          this.joinBtn = CreateEl("button", {}, "Join Room")
        )
      )
    );

    root.appendChild(this.root);
    this.bindEvents();
  }

  bindEvents() {
    this.createBtn.addEventListener("click", () => {
      const name = this.nameInput.value.trim();
      const isHost = true;

      if (!name) {
        showWarning("Please enter a name");
        SFX.play("warning");
        return;
      }

      this.gameClient.createRoom(name, (res) => {
        if (!res?.success) {
          showWarning(res?.error || "Failed to create room");
          SFX.play("warning");
          return;
        }

        const roomId = res.roomId;

        //  show mode selection popup
        this.showModeSelectionPopup({
          name,
          roomId,
          isHost,
        });
      });
    });


    this.joinBtn.addEventListener("click", () => {
      const name = this.nameInput.value.trim();
      const room = this.roomInput.value.trim();
      const isHost = false;
      if (!name || !room) {
        showWarning("Name and Room ID are required");
        SFX.play('warning');
        return;
      }

      this.gameClient.joinRoom(name, room, (res) => {
        if (!res?.success) {
          showWarning(res?.error || "Failed to join room");
          SFX.play('warning');
          return;
        }
        this.uiManager.showWaitingRoom(name, isHost);
      });
    });
  }

  unmount() {
    this.root?.remove();
  }

  showModeSelectionPopup({ name, roomId, isHost }) {
    let botCount = 1;
    let botsConfig = [{ level: "easy", strategy: "balanced", speed: "slow" }];

    // Container for bot difficulty rows (created once)
    this.botsDifficultyContainer = CreateEl("div", {
      class: "bots-difficulty-container",
    });

    // Bot count input
    const botCountInput = CreateEl("input", {
      type: "number",
      min: 1,
      max: 3,
      value: 1,
      onchange: (e) => {
        botCount = Math.min(3, Math.max(1, Number(e.target.value)));
        e.target.value = botCount;

        // Reset
        this.botsDifficultyContainer.innerHTML = "";
        botsConfig = [];

        for (let i = 0; i < botCount; i++) {
          botsConfig.push({
            level: "easy",
            strategy: "balanced",
            speed: "slow",
          });

          // Difficulty
          const levelSelect = CreateEl(
            "select",
            {},
            CreateEl("option", { value: "easy" }, "Easy"),
            CreateEl("option", { value: "medium" }, "Medium"),
            CreateEl("option", { value: "hard" }, "Hard")
          );

          // Strategy
          const strategySelect = CreateEl(
            "select",
            {},
            CreateEl("option", { value: "balanced" }, "Balanced"),
            CreateEl("option", { value: "aggressive" }, "Aggressive"),
            CreateEl("option", { value: "defensive" }, "Defensive")
          );

          // Speed
          const speedSelect = CreateEl(
            "select",
            {},
            CreateEl("option", { value: "slow" }, "Slow"),
            CreateEl("option", { value: "normal" }, "Normal"),
            CreateEl("option", { value: "fast" }, "Fast")
          );

          const row = CreateEl(
            "div",
            { class: "bot-difficulty-row easy" },
            CreateEl("span", {}, `Bot ${i + 1}`),
            levelSelect,
            strategySelect,
            speedSelect,
          );

          // Difficulty change
          levelSelect.onchange = (ev) => {
            const level = ev.target.value;
            botsConfig[i].level = level;

            row.classList.remove("easy", "medium", "hard");
            row.classList.add(level);
          };

          // Strategy change
          strategySelect.onchange = (ev) => {
            const strategy = ev.target.value;
            botsConfig[i].strategy = strategy;

            row.classList.remove("balanced", "aggressive", "defensive");
            row.classList.add(strategy);
          };

          // Speed change
          speedSelect.onchange = (ev) => {
            const speed = ev.target.value;            
            botsConfig[i].speed = speed;

            row.classList.remove("slow", "normal", "fast");
            row.classList.add(speed);
          };

          this.botsDifficultyContainer.appendChild(row);
        }

      },
    });


    const modeSection = CreateEl(
      "div",
      { class: "single-options hidden" },

      CreateEl(
        "div",
        { class: "bot-count-row" },
        CreateEl("label", {}, "Number of bots"),
        botCountInput
      ),

      this.botsDifficultyContainer
    );


    botCountInput.dispatchEvent(new Event("change"));

    let overlay;


    const startBtn = CreateEl(
      "button",
      {
        class: "start-btn",
        onclick: () => {
          overlay.remove();
          this.uiManager.showWaitingRoom(name, true, roomId);
          this.gameClient.startSingleGame(botsConfig, (res) => {
            if (!res?.success) {
              alert(res?.error || "Failed to start single-player game");
              return;
            }

            console.log("Single player game started");
          });
        },
      },
      "Start Game"
    );

    modeSection.appendChild(startBtn);

    overlay = CreateEl(
      "div",
      { class: "mode-overlay" },
      CreateEl(
        "div",
        { class: "mode-popup" },
        CreateEl("h2", {}, "Choose Game Mode"),
        CreateEl(
          "div",
          { class: "mode-buttons" },
          CreateEl(
            "button",
            {
              class: "mode-btn single",
              onclick: () => modeSection.classList.remove("hidden"),
            },
            "🎮 Single Player"
          ),
          CreateEl(
            "button",
            {
              class: "mode-btn multi",
              onclick: () => {
                overlay.remove();
                this.uiManager.showWaitingRoom(name, isHost, roomId);
              },
            },
            "🌐 Multiplayer"
          )
        ),
        modeSection
      )
    );

    document.body.appendChild(overlay);
  }

}
