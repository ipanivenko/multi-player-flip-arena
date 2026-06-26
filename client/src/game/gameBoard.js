import { GameLoop } from "./gameLoop.js";
import SFX from '../sounds/soundClass.js';


export class GameBoard {
  constructor() {
    this.inputMode = "mouse";
    this.width = 0;
    this.height = 0;
    this.cells = [];
    this.root = null;

    this.state = {
      cursorX: 0,
      cursorY: 0,
      activeX: -1,
      activeY: -1,
      lastRenderedCursorX: -1,
      lastRenderedCursorY: -1,
      lastRenderedActiveX: -1,
      lastRenderedActiveY: -1,
    };

    this.storeState = null;
    this.needsRender = true;
    this._onKeyDown = this._onKeyDown.bind(this);

    // Click throttle - max 10 clicks per second
    this.lastClickTime = 0;
    this.clickCooldown = 100; // ms

    this.loop = new GameLoop(
      (dt) => this.update(dt),
      () => this.render()
    );
  }

  setStore(store) {
    store.subscribe((newState) => {
      this.storeState = newState;
    });
  }

  update() {
    if (this.width <= 0 || this.height <= 0) return;

    this.state.cursorX = Math.max(0, Math.min(this.width - 1, this.state.cursorX));
    this.state.cursorY = Math.max(0, Math.min(this.height - 1, this.state.cursorY));
  }

  render() {
    if (!this.needsRender) return;

    // Hover rendering
    if (
      this.state.cursorX !== this.state.lastRenderedCursorX ||
      this.state.cursorY !== this.state.lastRenderedCursorY
    ) {
      const oldCell = this.getCell(
        this.state.lastRenderedCursorX,
        this.state.lastRenderedCursorY
      );
      if (oldCell) oldCell.classList.remove("hover");

      const newCell = this.getCell(this.state.cursorX, this.state.cursorY);
      if (newCell && this.inputMode === "keyboard")
        newCell.classList.add("hover");

      this.state.lastRenderedCursorX = this.state.cursorX;
      this.state.lastRenderedCursorY = this.state.cursorY;
    }

    // Active rendering
    if (
      this.state.activeX !== this.state.lastRenderedActiveX ||
      this.state.activeY !== this.state.lastRenderedActiveY
    ) {
      const oldActive = this.getCell(
        this.state.lastRenderedActiveX,
        this.state.lastRenderedActiveY
      );
      if (oldActive) oldActive.classList.remove("active");

      const newActive = this.getCell(this.state.activeX, this.state.activeY);
      if (newActive) newActive.classList.add("active");

      this.state.lastRenderedActiveX = this.state.activeX;
      this.state.lastRenderedActiveY = this.state.activeY;
    }

    this.needsRender = false;
  }

  setInputMode(mode) {
    this.inputMode = mode;

    if (mode === "mouse") {
      this.clearHover();
    } else if (mode === "keyboard") {
      // Don’t try to hover if grid not built yet
      if (this.width > 0 && this.height > 0 && this.cells.length > 0) {
        this.setHover(this.state.cursorX, this.state.cursorY);
      }
    }
  }

  clearHover() {
    if (this.hoverCell) this.hoverCell.classList.remove("hover");
    this.hoverCell = null;
  }

  initialize(gameState) {
    this.root = document.getElementById("game-board");
    this.root.innerHTML = "";

    this.root.tabIndex = 0;

    this.height = gameState.board.length;
    this.width = gameState.board[0].length;

    this.cells = [];

    for (let y = 0; y < this.height; y++) {
      const row = [];
      for (let x = 0; x < this.width; x++) {
        const cell = document.createElement("div");
        cell.className = "cell neutral";
        cell.dataset.x = x;
        cell.dataset.y = y;

        cell.addEventListener("click", () => {
          this.setInputMode("mouse");

          const cx = Number(cell.dataset.x);
          const cy = Number(cell.dataset.y);

          this.state.cursorX = cx;
          this.state.cursorY = cy;

          this.setActiveCell(cx, cy);
          SFX.play('flip');
        });

        this.root.appendChild(cell);
        row.push(cell);
      }
      this.cells.push(row);
    }

    this.root.removeEventListener("keydown", this._onKeyDown);
    this.root.addEventListener("keydown", this._onKeyDown);

    this.root.focus();
    this.setInputMode("keyboard");

    this.loop.start();
  }

  getCell(x, y) {
    if (!Number.isInteger(x) || !Number.isInteger(y)) return null;

    if (y < 0 || y >= this.cells.length) return null;
    const row = this.cells[y];
    if (!row || x < 0 || x >= row.length) return null;

    return row[x] ?? null;
  }

  move(dx, dy) {
    this.state.cursorX += dx;
    this.state.cursorY += dy;
    this.needsRender = true;
  }

  setActiveCell(x, y) {
    this.state.activeX = x;
    this.state.activeY = y;
    this.state.cursorX = x;
    this.state.cursorY = y;
    this.needsRender = true;
    this.onCellClick?.(x, y);
  }

  setHover(x, y) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    if (this.width <= 0 || this.height <= 0) return;

    const clampedX = Math.max(0, Math.min(this.width - 1, Math.trunc(x)));
    const clampedY = Math.max(0, Math.min(this.height - 1, Math.trunc(y)));

    if (this.hoverCell) this.hoverCell.classList.remove("hover");

    const cell = this.getCell(clampedX, clampedY);
    if (!cell) return;

    if (this.inputMode === "keyboard") cell.classList.add("hover");
    this.hoverCell = cell;

    this.state.cursorX = clampedX;
    this.state.cursorY = clampedY;

    this.needsRender = true;
  }

  _onKeyDown(e) {
    if (this.inputMode !== "keyboard") this.setInputMode("keyboard");

    const k = e.key;

    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(k)) {
      e.preventDefault();
      this.needsRender = true;
    }

    if (k === "ArrowUp") this.move(0, -1);
    else if (k === "ArrowDown") this.move(0, 1);
    else if (k === "ArrowLeft") this.move(-1, 0);
    else if (k === "ArrowRight") this.move(1, 0);
    else if (k === "Enter") {
      this.setActiveCell(this.state.cursorX, this.state.cursorY);
      SFX.play('flip');
    }
    else if (k === "p" || k === "P") {
      e.preventDefault();
      this.onPauseToggle?.();
    }
  }

  setCellClick(fn) {
    this.onCellClick = fn;
  }

  setPauseToggle(fn) {
    this.onPauseToggle = fn;
  }

  applyMovePatch(patch) {
    const changed = patch?.changedCells ?? [];
    for (const c of changed) {
      const cell = this.getCell(c.x, c.y);
      if (!cell) continue;

      // Remove old color classes (faster than replacing className)
      cell.classList.remove('neutral', 'red', 'blue', 'green', 'yellow');

      // Add new color
      if (c.newColor) {
        cell.classList.add(c.newColor);
      }
    }
  }
}
