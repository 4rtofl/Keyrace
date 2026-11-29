import { randomUUID } from 'node:crypto';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { WebSocket, WebSocketServer } from 'ws';
import { RoomManager } from './roomManager.js';
import { RecordStore } from './recordStore.js';
import type { ClientMessage, GameMode, LeaderboardResponse, ServerMessage } from '../src/shared/types.js';

const PORT = Number(process.env.PORT ?? 8082);
const HEARTBEAT_MS = 25_000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// In built output (__dirname = dist/server/server), client bundle is at ../../client
const CLIENT_DIST_DIR = path.resolve(__dirname, '../../client');

interface ClientSocket extends WebSocket {
  playerId: string;
  isAlive: boolean;
}

const app = express();
app.disable('x-powered-by');

const sockets = new Map<string, ClientSocket>();
const recordStore = new RecordStore();

const roomManager = new RoomManager((playerId, msg) => {
  const ws = sockets.get(playerId);
  if (ws && ws.readyState === WebSocket.OPEN) {
    sendJson(ws, msg);
  }
}, recordStore);

function sendJson(ws: WebSocket, payload: ServerMessage): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

app.get('/healthz', (_req, res) => {
  res.json({
    ok: true,
    rooms: roomManager.roomCount,
    players: roomManager.playerCount,
    records: recordStore.getTotalCount()
  });
});

app.get('/api/leaderboard', (req, res) => {
  const rawMode = String(req.query.mode ?? 'ja');
  const mode: GameMode =
    rawMode === 'en' || rawMode === 'code' ? rawMode : 'ja';
  const rawLimit = Number(req.query.limit ?? 10);
  const limit = Number.isFinite(rawLimit)
    ? Math.max(1, Math.min(50, Math.floor(rawLimit)))
    : 10;

  const payload: LeaderboardResponse = {
    mode,
    entries: recordStore.getLeaderboard(mode, limit),
    totalRecords: recordStore.getTotalCount(mode)
  };
  res.json(payload);
});

app.use(express.static(CLIENT_DIST_DIR));

app.get('/{*splat}', (_req, res) => {
  res.sendFile(path.join(CLIENT_DIST_DIR, 'index.html'));
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

wss.on('connection', (rawWs: WebSocket) => {
  const ws = rawWs as ClientSocket;
  ws.playerId = randomUUID();
  ws.isAlive = true;
  sockets.set(ws.playerId, ws);

  sendJson(ws, { type: 'welcome', playerId: ws.playerId });

  ws.on('pong', () => {
    ws.isAlive = true;
  });

  ws.on('message', (data) => {
    let msg: ClientMessage;
    try {
      msg = JSON.parse(data.toString()) as ClientMessage;
    } catch {
      sendJson(ws, {
        type: 'error',
        code: 'INVALID_JSON',
        message: '受信メッセージの形式が不正です'
      });
      return;
    }

    switch (msg.type) {
      case 'create_room':
        roomManager.createRoom(ws.playerId, msg.name, msg.mode, msg.maxPlayers);
        break;
      case 'join_room':
        roomManager.joinRoom(ws.playerId, msg.code, msg.name);
        break;
      case 'quick_match':
        roomManager.quickMatch(ws.playerId, msg.name, msg.mode);
        break;
      case 'toggle_ready':
        roomManager.toggleReady(ws.playerId);
        break;
      case 'set_mode':
        roomManager.setMode(ws.playerId, msg.mode);
        break;
      case 'set_max_players':
        roomManager.setMaxPlayers(ws.playerId, msg.maxPlayers);
        break;
      case 'set_bot_count':
        roomManager.setBotCount(ws.playerId, msg.count);
        break;
      case 'add_bot':
        roomManager.addBot(ws.playerId);
        break;
      case 'remove_bot':
        roomManager.removeBot(ws.playerId, msg.playerId);
        break;
      case 'start_race':
        roomManager.startRace(ws.playerId);
        break;
      case 'progress_update':
        roomManager.updateProgress(ws.playerId, msg);
        break;
      case 'rematch':
        roomManager.rematch(ws.playerId);
        break;
      case 'leave_room':
        roomManager.leaveRoom(ws.playerId);
        break;
      default:
        sendJson(ws, {
          type: 'error',
          code: 'UNKNOWN_MESSAGE',
          message: '未対応のコマンドです'
        });
    }
  });

  ws.on('close', () => {
    sockets.delete(ws.playerId);
    roomManager.leaveRoom(ws.playerId);
  });

  ws.on('error', () => {
    sockets.delete(ws.playerId);
    roomManager.leaveRoom(ws.playerId);
  });
});

const heartbeat = setInterval(() => {
  for (const ws of wss.clients) {
    const client = ws as ClientSocket;
    if (!client.isAlive) {
      client.terminate();
      continue;
    }
    client.isAlive = false;
    client.ping();
  }
}, HEARTBEAT_MS);

function shutdown(): void {
  clearInterval(heartbeat);
  roomManager.disposeAll();
  wss.close(() => {
    server.close(() => {
      process.exit(0);
    });
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Keyrace listening on http://0.0.0.0:${PORT}`);
});
