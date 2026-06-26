import { io } from 'socket.io-client';

export class SocketManager{
    constructor(url){
       this.url = url;
        this.socket = null;
    }
//method to establish connection
    connect(){
        this.socket = io(this.url, {
            autoConnect: true,
            reconnection: true,
            reconnectionAttempts: 5,
            reconnectionDelay: 1000,
        })

        this.SetupConnectionListeners();
    }
    //connection health
    SetupConnectionListeners(){
        this.socket.on("connect", () => {
            console.log(`%c Connected: ${this.socket.id}`, "color: #4CAF50; font-weight: bold;");
        });
        this.socket.on("connect_error", (err) => {
            console.log("Socket Connection Error:", err.message);
        });
        this.socket.on("reconnect_attempt", (attempt) => {
            console.log(`Attempting to reconnect... (${attempt})`);
        });
    }

    
    // Method to "Emit" (Send) data to the server
    emit(event, ...args) {
        if (this.socket) {
            this.socket.emit(event, ...args);
        }
    }

    // Method to "On" (Listen) for data from the server
    on(eventName, callback) {
        if (this.socket) {
            this.socket.on(eventName, callback);
        }
    }

    // Method to listen once and auto-unregister
    once(eventName, callback) {
        if (this.socket) {
            this.socket.once(eventName, callback);
        }
    }

    // Get current socket ID
    getPlayerId() {
        return this.socket?.id || null;
    }
}

