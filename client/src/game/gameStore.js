export class GameStore {
  constructor() {
    this.state = null;
    this.listeners = new Set();
    
  }

  subscribe(fn) {
    this.listeners.add(fn);
    fn(this.state);
    return () => this.listeners.delete(fn);
  }

 setState(patch) {
  this.state = { ...(this.state ?? {}), ...(patch ?? {}) };
  for (const fn of this.listeners) fn(this.state);
 }

  
}
