import { NPCPlayer } from "../../npc/NPCController.js";

export class BotHandler {
    constructor(roomManager, io) {
        this.roomManager = roomManager;
        this.io = io;

        // Track active bot loops per room
        this.activeRooms = new Set();
    }

    startForRoom(roomId) {
        if (this.activeRooms.has(roomId)) return;

        const room = this.roomManager.getRoom(roomId);
        if (!room || !room.gameState.isSinglePlayer) return;

        room.gameState.npcs = [];

        room.gameState.npcConfig.forEach((cfg, index) => {
            const player = room.gameState.players.get(`BOT_${index + 1}`);

            const npc = new NPCPlayer({
                id: player.id,
                color: player.color,
                level: cfg.level,
                speed: cfg.speed,
            });

            room.gameState.npcs.push(npc);
            this.runNPC(roomId, npc);
        });

        this.activeRooms.add(roomId);
    }

    runNPC(roomId, npc) {

        const tick = () => {
            const room = this.roomManager.getRoom(roomId);
            if (!room || !room.gameState.isRunning) return;
            const board = room.gameState.board;

            const move = npc.decideMove(board);
            if (!move) return this.scheduleNext(npc, tick);

            const result = room.gameState.processMove(
                npc.id,
                move.x,
                move.y
            );



            if (result) {
                this.io.to(roomId).emit('move_made', {
                    ...result,
                    scores: this.getBotsScores(room.gameState),
                    combo: result.combo,
                    bonusPoints: result.bonusPoints
                });
            }

            this.scheduleNext(npc, tick);
        };

        this.scheduleNext(npc, tick);
    }

    scheduleNext(npc, fn) {
        setTimeout(fn, npc.getReactionTime());
    }

    stopForRoom(roomId) {
        this.activeRooms.delete(roomId);
    }

    getBotsScores(gameState) {
        const scores = {};
        gameState.players.forEach(player => {
            scores[player.id] = {
                name: player.name,
                color: player.color,
                score: player.score
            };
        });
        return scores;
    }

}
