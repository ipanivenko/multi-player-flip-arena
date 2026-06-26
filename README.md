# 🎮 Flip-arena - Multiplayer Grid Battle Game

**Flip-arena** is an ultimate real-time multiplayer grid battle game with smooth 60 FPS gameplay, comprehensive sound effects, and competitive features.

![alt text](image.png)

## 🌐 Play Online Now!

**🎮 Live Demo:** [https://flip-arena-client.onrender.com](https://flip-arena-client.onrender.com)

**Note:** The online version is optimized for multiplayer mode. Single-player (NPC) mode you can play only by running the server.

## ✨ Features

### 🎯 Core Gameplay
- **2-4 Players**: Real-time multiplayer support for competitive matches
- **Real-time Sync**: WebSocket-based instant game state synchronization
- **Combo System**: Earn bonus points for rapid consecutive moves (< 3 seconds)
- **30-Second Rounds**: Fast-paced, strategic gameplay
- **Rematch System**: Automatic countdown and game restart with same players
- **Unique Names**: Server-side validation prevents duplicate player names

### 🎮 Game Controls
- **Mouse**: Click on any cell to make a move
- **Keyboard Navigation**: Arrow keys or WASD to navigate grid
- **Keyboard Selection**: Enter to select highlighted cell
- **Pause/Resume**: P key to pause/resume (only if you paused)
- **Separate Controls**:
  - **Pause Button**: Only the player who paused can resume
  - **Quit Button**: Leave game with confirmation dialog
- **Visual Feedback**: Hover effects, keyboard highlights, pause notifications

### 🎨 Visual Excellence
- **60 FPS Rendering**: Optimized DOM-based rendering with requestAnimationFrame
- **Smooth Animations**: CSS transitions with `will-change` optimization
- **Modern UI**: Gradients, shadows, and polished design
- **Color-coded Players**: Each player gets a unique color (yellow, blue, red, green)
- **Real-time Score Display**: Live score updates during gameplay
- **Pause Notifications**: Shows which player paused the game

### 🔊 Enhanced Audio
- **9 Sound Effects**: All synthesized using Web Audio API
  - `start`: Game start fanfare
  - `flip`: Cell change (randomized pitch for variety)
  - `win`: Victory celebration with major chord
  - `pause`/`resume`: Smooth transition sounds
  - `click`: UI interaction feedback
  - `tick`: Countdown warning for final seconds
  - `warning`: Alert tone
  - `quit`: Exit sound

### 📱 Mobile & Cross-Platform Support
- **Responsive Design**: Optimized for phones, tablets, and desktop
- **Touch-Friendly Controls**: Minimum 44-48px buttons for comfortable tapping
- **Adaptive Layout**: Grid automatically scales to fit any screen size
- **Mobile-Optimized UI**: Simplified interface on small screens for better gameplay
- **Works Everywhere**: Play on desktop, laptop, tablet, or smartphone

## 🏗️ Project Architecture

```
finalflip/
├── server/                      # Backend (Node.js + Socket.io)
│   ├── src/
│   │   ├── core/               # Game logic
│   │   │   ├── GameEngine.js   # Pure game rules and flip mechanics
│   │   │   └── GameState.js    # State management + combo system + pause control
│   │   ├── network/            # Networking layer
│   │   │   ├── SocketServer.js # Socket.io setup
│   │   │   ├── RoomManager.js  # Room lifecycle management
│   │   │   └── handlers/       # Event handlers
│   │   │       ├── RoomHandlers.js    # Room creation/joining
│   │   │       └── GameHandlers.js    # Game actions + rematch
│   │   └── server.js           # Entry point (port 3000)
│   └── package.json
│
└── client/                     # Frontend (Vanilla JS + Vite)
    ├── src/
    │   ├── game/              # Game logic
    │   │   ├── gameClient.js           # Client-side game controller
    │   │   ├── gameStore.js            # State management
    │   │   ├── Renderer.js             # 60 FPS DOM rendering
    │   │   ├── SoundManager.js         # Enhanced audio (9 sounds)
    │   │   └── KeyboardController.js   # Keyboard input handling
    │   ├── network/           # Client networking
    │   │   └── socket.js      # Socket.io client wrapper
    │   ├── screens/           # UI screens
    │   │   ├── joinScreen.js           # Room creation/joining
    │   │   ├── lobbyScreen.js          # Waiting room
    │   │   ├── gameScreen.js           # Main gameplay
    │   │   └── gameOver.js             # Results + rematch
    │   ├── ui/                # UI management
    │   │   └── ui_manager.js           # Screen transitions
    │   └── main.js            # Entry point
    ├── styles/                # CSS styling
    │   ├── global.css
    │   ├── joinScreen.css
    │   ├── lobbyScreen.css
    │   └── gameScreen.css
    ├── index.html
    └── package.json
```

## 🚀 Quick Start

### Option 1: Play Online (Easiest!)

Just open the link and start playing - no installation needed!

**🎮 [Play Flip-arena Online](https://flip-arena-client.onrender.com)**

**How to play:**
1. Open the link in your browser (works on mobile too!)
2. Enter your name
3. **Create a room** or **Join a room** with a friend
4. Start playing!

**Note:** First load may take 30 seconds as the server wakes up from sleep mode.

---

### Option 2: Run Locally

### Prerequisites
- Node.js 18+
- npm 9+

### Installation

**Install all dependencies at once:**
```bash
npm run install:all
```

**Or install separately:**
```bash
# Install root dependencies
npm install

# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### Running the Game

**Option 1: Run both servers concurrently (Recommended)**
```bash
# From project root
npm run dev
```
This starts both backend (port 3000) and frontend (port 5173) simultaneously.

**Option 2: Run servers separately**
```bash
# Terminal 1 - Backend (port 3000)
cd server
npm run dev

# Terminal 2 - Frontend (port 5173)
cd client
npm run dev
```

**Option 3: Production mode**
```bash
# Terminal 1 - Backend
cd server
npm start

# Terminal 2 - Frontend
cd client
npm run dev
```

### Accessing the Game

Open your browser and navigate to:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000


## 🎮 How to Play

### Starting a Game

**Player 1 (Host):**
1. Open http://localhost:5173
2. Enter your name
3. Click **"Create Room (Host)"**
4. Share the Room ID with other players
5. Wait for players to join
6. Click **"Start Game"** when ready

**Player 2-4 (Guests):**
1. Open http://localhost:5173 (use incognito/different browser for testing locally)
2. Enter your name (must be unique)
3. Enter the Room ID shared by the host
4. Click **"Join Room"**
5. Wait for host to start the game

### Game Rules

**Objective:** Have the most cells of your color when the 30-second timer runs out.

**Mechanics:**
- Click any cell to flip all 4 adjacent cells (top, bottom, left, right)
- Flip rules:
  - **Your color** → becomes **neutral** (gray)
  - **Neutral or enemy color** → becomes **your color**
- Edge cells only flip 3 neighbors, corner cells only flip 2

**Combo System:**
- Make moves within 3 seconds of each other to build a combo
- Combo ≥ 3: Earn bonus points!
- Formula: `bonus = changed_cells × combo × 0.1`
- Example: 5x combo, 4 cells changed = +2.0 bonus points

**Controls:**
- **Mouse**: Click any cell
- **Keyboard**:
  - Arrow Keys or WASD to move highlight
  - Enter to flip selected cell
  - P key to pause/resume (if you paused)
- **Pause Button**: Pause the game (only you can resume)
- **Quit Button**: Leave the game (requires confirmation)

**Strategy Tips:**
- Control the center for maximum influence
- Block opponents by creating neutral zones
- Build combos for extra points
- Watch the timer and opponent scores
- Use pause strategically (only you can resume!)

### After the Game

**Game Over Screen shows:**
- Winner(s) with trophy icon
- Final scores for all players
- **Play Again button**: Request a rematch

**Rematch System:**
- All players must click "Play Again"
- Status shows: "Waiting for players (X/Y ready)"
- When all ready: 5-second countdown appears
- Game automatically restarts with same players

## 🌐 Network Events

### Room Events
- `create_room` - Create new game room
- `join_room` - Join existing room (validates unique names)
- `leave_room` - Leave room

### Game Events
- `start_game` - Host starts the game
- `player_move` - Make a move (server validates)
- `pause_game` - Pause game (stores pauserId)
- `resume_game` - Resume game (only if you paused)
- `quit_game` - Quit and leave room

### Server Updates
- `room_created` - Room successfully created
- `player_joined` - New player joined (with updated player list)
- `game_started` - Game has started
- `game_state_update` - Real-time state updates
- `score_update` - Score changes with combo info
- `timer_update` - Countdown timer updates
- `game_paused` - Game paused (includes who paused)
- `game_resumed` - Game resumed
- `game_ended` - Game over with winner and final scores
- `player_quit` - Player left the game
- `rematch_status` - Rematch ready status (X/Y players)
- `rematch_countdown` - 5-second countdown
- `error` - Error message

## 🛠️ Tech Stack

**Backend:**
- Node.js
- Express.js
- Socket.io (WebSocket)
- ES6 Modules

**Frontend:**
- Vanilla JavaScript (ES6+)
- Vite (build tool)
- Socket.io-client
- Web Audio API
- CSS Grid + Flexbox

**No frameworks, no dependencies bloat - pure performance!**


## 🐛 Troubleshooting

### Connection Issues
**Problem:** "Socket Connection Error" or 500 errors

**Solution:**
1. Ensure backend is running on port 3000: `cd server && npm run dev`
2. Check `client/src/main.js` has `BACKEND_URL = "http://localhost:3000"`
3. Clear browser cache and reload

### Game Not Starting After Rematch
**Problem:** Countdown completes but nothing happens

**Solution:**
1. Check browser console for errors
2. Ensure all players clicked "Play Again"
3. Refresh all browser windows and rejoin

### Duplicate Name Error
**Problem:** "This name is already in use"

**Solution:**
- Each player must have a unique name in the room
- Choose a different name or wait for the other player to leave

### Pause/Resume Not Working
**Problem:** Can't resume after pause

**Solution:**
- Only the player who clicked "Pause" can click "Resume"
- Other players see pause notification but cannot resume
- If stuck, have all players refresh and rejoin

### Port Already in Use
**Problem:** EADDRINUSE error

**Solution:**
```bash
# Kill process on port 3000 (backend)
lsof -ti:3000 | xargs kill -9

# Kill process on port 5173 (frontend)
lsof -ti:5173 | xargs kill -9
```

### Timer Not Counting Down
**Problem:** Timer stuck at 30

**Solution:**
1. Check server console for errors
2. Restart backend server
3. Refresh all clients

## 📋 Features Checklist

### Core Requirements ✅
- ✅ 2-4 players multiplayer
- ✅ 60 FPS DOM rendering
- ✅ Real-time synchronization
- ✅ Unique player names validation
- ✅ Visual feedback for all actions
- ✅ Score tracking with combos
- ✅ 30-second timer countdown
- ✅ Winner determination
- ✅ Pause functionality (with restriction)
- ✅ Quit functionality
- ✅ Grid rendering (10x10)
- ✅ Color transitions

### Extra Features ✅
- ✅ Keyboard controls (Arrow keys/WASD)
- ✅ Sound effects (9 types)
- ✅ Combo system (bonus points)
- ✅ Rematch system (automatic countdown)
- ✅ Visual excellence (modern UI)
- ✅ Minimal lag (< 16ms frame time)
- ✅ Pause restrictions (only pauser can resume)
- ✅ Separate Pause and Quit buttons
- ✅ Player quit notifications

## 🎯 Gameplay Screenshots

**Join Screen:**
- Enter name and create/join room
- Room ID sharing system

**Lobby Screen:**
- Shows all connected players with colors
- Host controls "Start Game" button

**Game Screen:**
- 10x10 grid with real-time color changes
- Live scores and timer display
- Combo indicators
- Separate Pause and Quit buttons

**Game Over Screen:**
- Winner announcement with trophy
- Final scores for all players
- Play Again button with rematch status

**Pause State:**
- Notification showing who paused
- Only pauser sees "Resume" button
- Others see "Game paused by [Name]"

