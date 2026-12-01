import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { WebSocket, WebSocketServer } from 'ws';
import { RoomManager } from './roomManager.js';
import { isBlockedName } from './nameFilter.js';
import { parseClientMessage } from './parseMessage.js';
import { createLimiter } from './rateLimit.js';
import { RecordStore } from './recordStore.js';
import type { GameMode, LeaderboardResponse, ServerMessage } from '../src/shared/types.js';

const PORT = Number(process.env.PORT ?? 8082);
const HEARTBEAT_MS = 25_000;
const MAX_MESSAGE_BYTES = 4096;
const MAX_CONNECTIONS = 500;
// A classroom or office can share one address.
const MAX_CONNECTIONS_PER_IP = 30;
// Share cards need absolute URLs, e.g. https://example.com
const PUBLIC_URL = (process.env.PUBLIC_URL ?? '').replace(/\/+$/, '');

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
app.use((_req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'strict-origin-when-cross-origin'
  });
  next();
});

const sockets = new Map<string, ClientSocket>();
const connectionsByIp = new Map<string, number>();
const roomEntryLimit = createLimiter(30, 0.5);
const apiLimit = createLimiter(120, 5);

// Behind Cloudflare every socket comes from the proxy, so use the header it sets.
// The port must not be reachable directly, or the header could be forged.
function clientIp(req: http.IncomingMessage): string {
  return String(req.headers['cf-connecting-ip'] ?? req.socket.remoteAddress ?? '');
}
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
  if (!apiLimit.allow(clientIp(req))) {
    res.sendStatus(429);
    return;
  }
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

const page = fs
  .readFileSync(path.join(CLIENT_DIST_DIR, 'index.html'), 'utf8')
  .replaceAll('__PUBLIC_URL__', PUBLIC_URL);

// Crawlers do not run scripts, so an invite link gets its card title here.
function sendPage(req: express.Request, res: express.Response): void {
  const room = String(req.query.room ?? '').toUpperCase();
  const html = /^[A-Z0-9]{4}$/.test(room)
    ? page.replace(/(property="og:title" content=")[^"]*/, `$1ルーム ${room} で対戦しよう｜Keyrace`)
    : page;
  res.type('html').send(html);
}

app.get(['/', '/index.html'], sendPage);
app.use(express.static(CLIENT_DIST_DIR));
app.get('/{*splat}', sendPage);

const server = http.createServer(app);
const wss = new WebSocketServer({
  server,
  path: '/ws',
  maxPayload: MAX_MESSAGE_BYTES,
  // Refusing the upgrade lets the client's reconnect backoff keep growing.
  verifyClient: ({ req }, done) => {
    const open = connectionsByIp.get(clientIp(req)) ?? 0;
    done(wss.clients.size < MAX_CONNECTIONS && open < MAX_CONNECTIONS_PER_IP, 429);
  }
});

wss.on('connection', (rawWs: WebSocket, req) => {
  const ws = rawWs as ClientSocket;
  const ip = clientIp(req);
  connectionsByIp.set(ip, (connectionsByIp.get(ip) ?? 0) + 1);
  // Typing sends one message per key, far below this.
  const messageLimit = createLimiter(100, 40);
  ws.playerId = randomUUID();
  ws.isAlive = true;
  sockets.set(ws.playerId, ws);

  sendJson(ws, { type: 'welcome', playerId: ws.playerId });

  ws.on('pong', () => {
    ws.isAlive = true;
  });

  ws.on('message', (data) => {
    if (!messageLimit.allow('')) {
      ws.close(1008);
      return;
    }
    const msg = parseClientMessage(data.toString());
    if (!msg) {
      sendJson(ws, {
        type: 'error',
        code: 'INVALID_MESSAGE',
        message: '受信メッセージの形式が不正です'
      });
      return;
    }

    if (msg.type === 'create_room' || msg.type === 'join_room' || msg.type === 'quick_match') {
      const refusal = !roomEntryLimit.allow(ip)
        ? { code: 'RATE_LIMITED', message: '操作が多すぎます。少し待ってください' }
        : isBlockedName(msg.name)
          ? { code: 'NAME_NOT_ALLOWED', message: 'このニックネームは使えません' }
          : null;
      if (refusal) {
        sendJson(ws, { type: 'error', ...refusal });
        return;
      }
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
        sendJson(ws, { type: 'left_room' });
        break;
    }
  });

  ws.on('close', () => {
    const remaining = (connectionsByIp.get(ip) ?? 1) - 1;
    if (remaining > 0) connectionsByIp.set(ip, remaining);
    else connectionsByIp.delete(ip);
    sockets.delete(ws.playerId);
    roomManager.leaveRoom(ws.playerId);
  });

  ws.on('error', () => {
    sockets.delete(ws.playerId);
    roomManager.leaveRoom(ws.playerId);
  });
});

const heartbeat = setInterval(() => {
  roomEntryLimit.prune();
  apiLimit.prune();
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
