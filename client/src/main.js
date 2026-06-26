
import { SocketManager } from "./network/socket.js";
import { GameClient } from "./game/gameClient.js";
import { GameStore } from "./game/gameStore.js";
import { UIManager } from "./ui/ui_manager.js";

// Backend URL - uses environment variable or defaults to localhost
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";

console.log("Connecting to backend:", BACKEND_URL);

const socketManager = new SocketManager(BACKEND_URL);
const store = new GameStore();
const gameClient = new GameClient(socketManager, store);
const ui = new UIManager(gameClient, store);

socketManager.connect();
gameClient.init();
ui.showJoinScreen();
