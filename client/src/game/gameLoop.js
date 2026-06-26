export class GameLoop {
  constructor(update, render) {
    this.update = update; // Logic updates
    this.render = render; // Visual drawing
    this.lastTime = 0;
    this.targetFps = 60;
    this.frameTime = 1000 / this.targetFps;
    this.isRunning = false;

    // Bind loop once (PERFORMANCE FIX #1)
    this.boundLoop = this._loop.bind(this);
  }

  start() {
    this.isRunning = true;
    this.lastTime = performance.now();
    requestAnimationFrame(this.boundLoop); // Use pre-bound function
  }

  stop() {
    this.isRunning = false;
  }

  _loop(currentTime) {
    if (!this.isRunning) return;

    const deltaTime = currentTime - this.lastTime;

    // Simple frame throttling (PERFORMANCE FIX #2 - no lag spiral)
    if (deltaTime < this.frameTime) {
      requestAnimationFrame(this.boundLoop);
      return;
    }

    this.lastTime = currentTime - (deltaTime % this.frameTime);

    // Update and render
    this.update(deltaTime);
    this.render();

    // Reuse bound function (PERFORMANCE FIX #1)
    requestAnimationFrame(this.boundLoop);
  }
}
