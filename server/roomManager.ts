import { randomUUID } from 'node:crypto';
import {
  FIRST_HALF_COUNT,
  getPromptPool,
  pickRacePrompts,
  PROMPTS_PER_RACE
} from '../src/shared/prompts.js';
import type {
  GameMode,
  PlayerState,
  PromptItem,
  RoomSnapshot,
  ServerMessage
} from '../src/shared/types.js';
import { pickTail, referenceSpeed, strength } from './catchUp.js';
import { MAX_RANKED_WPM, type RecordStore } from './recordStore.js';

const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const MIN_PLAYERS = 2;
const MAX_PLAYERS_LIMIT = 8;
const DEFAULT_MAX_PLAYERS = 8;
const COUNTDOWN_SECONDS = 3;
const MAX_RACE_MS = 240_000;
const BOT_TICK_MS = 250;
const BOT_ONLY_GRACE_MS = 3_000;
const EMPTY_ROOM_TTL_MS = 30_000;
const MIN_RANKED_ACCURACY = 50;
// Alternative romaji spellings can be a little shorter than the prompt's target.
const MIN_TYPED_RATIO = 0.7;

const DUMMY_BOT_NAMES = [
  'Ghost Alpha',
  'Ghost Bravo',
  'Ghost Charlie',
  'Ghost Delta',
  'Ghost Echo',
  'Ghost Foxtrot',
  'Ghost Golf'
];
const DEFAULT_BOT_PROFILES = [
  { wpm: 54, accuracy: 97 },
  { wpm: 68, accuracy: 98 },
  { wpm: 80, accuracy: 99 }
];

/** Characters per millisecond of a bot. */
function botSpeed(bot: PlayerState): number {
  return (bot.botWpm ?? 60) / 12_000;
}

function totalChars(prompts: PromptItem[]): number {
  return prompts.reduce((sum, p) => sum + p.target.length, 0);
}

export interface InternalRoom extends Omit<RoomSnapshot, 'positionsHidden'> {
  countdownTimer: NodeJS.Timeout | null;
  botTimer: NodeJS.Timeout | null;
  raceTimeout: NodeJS.Timeout | null;
  botOnlyGraceTimer: NodeJS.Timeout | null;
  cleanupTimer: NodeJS.Timeout | null;
  recentPromptIds: Record<GameMode, string[]>;
  /** Each player's last prompts; `prompts` holds the ones everyone shares. */
  tails: Map<string, PromptItem[]>;
  /** Set once per race, when the first player completes the opening. */
  field: { reference: number; measured: Set<string> } | null;
  /** The latest measured speed of each human, keyed by mode and player. */
  lastSpeeds: Map<string, number>;
}

export type MessageSink = (playerId: string, msg: ServerMessage) => void;

export class RoomManager {
  private rooms = new Map<string, InternalRoom>();
  private playerToRoom = new Map<string, string>();
  private sink: MessageSink;
  private recordStore?: RecordStore;

  constructor(sink: MessageSink, recordStore?: RecordStore) {
    this.sink = sink;
    this.recordStore = recordStore;
  }

  get roomCount(): number {
    return this.rooms.size;
  }

  get playerCount(): number {
    return this.playerToRoom.size;
  }

  private generateCode(): string {
    for (let attempt = 0; attempt < 20; attempt++) {
      let code = '';
      for (let i = 0; i < 4; i++) {
        code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
      }
      if (!this.rooms.has(code)) return code;
    }
    return randomUUID().slice(0, 4).toUpperCase();
  }

  private sanitizeName(name: string, fallback: string): string {
    // Invisible and direction-override characters can disguise or break a name.
    const trimmed = name.replace(/[\p{Cc}\p{Cf}]/gu, '').trim().replace(/\s+/g, ' ');
    if (!trimmed) return fallback;
    return trimmed.slice(0, 16);
  }

  private nextDefaultPlayerName(room?: InternalRoom): string {
    if (!room) return 'プレイヤー1';
    const used = new Set(room.players.map((p) => p.name));
    let n = 1;
    while (used.has(`プレイヤー${n}`)) {
      n += 1;
    }
    return `プレイヤー${n}`;
  }

  private courseOf(room: InternalRoom, playerId: string): PromptItem[] {
    return [...room.prompts, ...(room.tails.get(playerId) ?? [])];
  }

  private toSnapshot(room: InternalRoom, viewerId?: string): RoomSnapshot {
    const positionsHidden = room.field !== null;
    // Hidden positions are not sent either, so they cannot be read from the traffic.
    const masked = positionsHidden && room.phase === 'racing';
    return {
      code: room.code,
      phase: room.phase,
      mode: room.mode,
      prompts: viewerId ? this.courseOf(room, viewerId) : room.prompts,
      positionsHidden,
      totalPrompts: room.totalPrompts,
      players: room.players.map((p) =>
        masked && p.id !== viewerId
          ? {
              ...p,
              progress: 0,
              promptIndex: 0,
              wpm: 0,
              accuracy: 100,
              correctChars: 0,
              mistakes: 0,
              finishedAt: null,
              rank: null
            }
          : { ...p }
      ),
      countdownSeconds: room.countdownSeconds,
      startedAt: room.startedAt,
      maxPlayers: room.maxPlayers
    };
  }

  private broadcast(
    room: InternalRoom,
    type: 'room_state' | 'countdown_tick' | 'race_started' | 'race_finished'
  ): void {
    for (const player of room.players) {
      if (player.isBot || !player.connected) continue;
      const snapshot = this.toSnapshot(room, player.id);
      this.sink(
        player.id,
        type === 'countdown_tick'
          ? { type, seconds: room.countdownSeconds ?? 0, room: snapshot }
          : { type, room: snapshot }
      );
    }
  }

  private nextAvailableSeat(room: InternalRoom): number {
    const used = new Set(room.players.map((p) => p.seat));
    for (let seat = 0; seat < room.maxPlayers; seat++) {
      if (!used.has(seat)) return seat;
    }
    return -1;
  }

  private clearRoomTimers(room: InternalRoom): void {
    if (room.countdownTimer) {
      clearInterval(room.countdownTimer);
      room.countdownTimer = null;
    }
    if (room.botTimer) {
      clearInterval(room.botTimer);
      room.botTimer = null;
    }
    if (room.raceTimeout) {
      clearTimeout(room.raceTimeout);
      room.raceTimeout = null;
    }
    if (room.botOnlyGraceTimer) {
      clearTimeout(room.botOnlyGraceTimer);
      room.botOnlyGraceTimer = null;
    }
    if (room.cleanupTimer) {
      clearTimeout(room.cleanupTimer);
      room.cleanupTimer = null;
    }
  }

  private remember(room: InternalRoom, mode: GameMode, prompts: PromptItem[]): void {
    const maxHistory = Math.floor(getPromptPool(mode).length * 0.8);
    const updated = [...room.recentPromptIds[mode], ...prompts.map((p) => p.id)];
    room.recentPromptIds[mode] = updated.slice(-maxHistory);
  }

  private assignNextPrompts(room: InternalRoom, mode: GameMode): void {
    room.mode = mode;
    room.prompts = pickRacePrompts(mode, new Set(room.recentPromptIds[mode]));
    room.totalPrompts = PROMPTS_PER_RACE;
    room.tails = new Map();
    room.field = null;
    this.remember(room, mode, room.prompts);
  }

  private tailPool(room: InternalRoom): readonly PromptItem[] {
    const pool = getPromptPool(room.mode);
    const recent = new Set(room.recentPromptIds[room.mode]);
    const fresh = pool.filter((p) => !recent.has(p.id));
    const varied = (['easy', 'medium', 'hard'] as const).every(
      (d) => fresh.filter((p) => p.difficulty === d).length >= 10
    );
    if (varied) return fresh;
    const shared = new Set(room.prompts.map((p) => p.id));
    return pool.filter((p) => !shared.has(p.id));
  }

  /** A rematch averages in the last race, so one slow opening moves the result less. */
  private blendSpeed(room: InternalRoom, playerId: string, speed: number): number {
    const last = room.lastSpeeds.get(`${room.mode}:${playerId}`);
    return last === undefined ? speed : (speed + last) / 2;
  }

  private measureField(room: InternalRoom, elapsedMs: number): InternalRoom['field'] {
    const speeds: number[] = [];
    const measured = new Set<string>();
    for (const player of room.players) {
      if (!player.isBot && !player.connected) continue;
      // Characters of the prompts, not keystrokes: romaji spellings differ in length.
      const position = (player.progress * room.totalPrompts) / 100;
      const chars = this.courseOf(room, player.id).reduce(
        (sum, p, i) => sum + p.target.length * Math.min(1, Math.max(0, position - i)),
        0
      );
      if (!player.isBot && chars === 0) continue;
      speeds.push(
        player.isBot ? botSpeed(player) : this.blendSpeed(room, player.id, chars / elapsedMs)
      );
      measured.add(player.id);
    }
    return { reference: referenceSpeed(speeds), measured };
  }

  /** Deals a player's last prompts when they complete the opening. */
  private assignTail(room: InternalRoom, player: PlayerState, elapsedMs: number): void {
    if (room.tails.has(player.id)) return;
    room.field ??= this.measureField(room, elapsedMs);

    const opening = totalChars(room.prompts.slice(0, FIRST_HALF_COUNT)) / elapsedMs;
    // Someone who had not typed when the field was measured gets the standard course.
    const wanted = room.field!.measured.has(player.id)
      ? strength(
          player.isBot ? botSpeed(player) : this.blendSpeed(room, player.id, opening),
          room.field!.reference
        )
      : 1;
    if (!player.isBot) room.lastSpeeds.set(`${room.mode}:${player.id}`, opening);

    const tail = pickTail(this.tailPool(room), wanted);
    room.tails.set(player.id, tail);
    this.remember(room, room.mode, tail);
  }

  private clampMaxPlayers(raw?: number): number {
    if (typeof raw !== 'number' || !Number.isFinite(raw)) return DEFAULT_MAX_PLAYERS;
    return Math.max(MIN_PLAYERS, Math.min(MAX_PLAYERS_LIMIT, Math.floor(raw)));
  }

  private createBotPlayer(room: InternalRoom, seat: number): PlayerState {
    const usedNames = new Set(room.players.map((p) => p.name));
    const dummyName =
      DUMMY_BOT_NAMES.find((n) => !usedNames.has(n)) ?? `Ghost ${seat + 1}`;

    const existingBotCount = room.players.filter((p) => p.isBot).length;
    const fallback = DEFAULT_BOT_PROFILES[existingBotCount % DEFAULT_BOT_PROFILES.length];
    const fromRecord = this.recordStore?.pickBotProfile(room.mode);
    const targetWpm = fromRecord?.wpm ?? fallback.wpm;
    const targetAcc = fromRecord?.accuracy ?? fallback.accuracy;

    return {
      id: `bot-${randomUUID().slice(0, 8)}`,
      name: dummyName,
      seat,
      isHost: false,
      isBot: true,
      botWpm: targetWpm,
      botAccuracy: targetAcc,
      ready: true,
      connected: true,
      progress: 0,
      promptIndex: 0,
      wpm: 0,
      accuracy: targetAcc,
      correctChars: 0,
      mistakes: 0,
      finishedAt: null,
      rank: null
    };
  }

  private normalizeSeats(room: InternalRoom): void {
    room.players.sort((a, b) => a.seat - b.seat);
    room.players.forEach((p, idx) => {
      p.seat = idx;
    });
  }

  createRoom(
    playerId: string,
    name: string,
    mode: GameMode = 'ja',
    maxPlayers: number = DEFAULT_MAX_PLAYERS
  ): RoomSnapshot {
    this.leaveRoom(playerId);

    const code = this.generateCode();
    const resolvedMax = this.clampMaxPlayers(maxPlayers);
    const player: PlayerState = {
      id: playerId,
      name: this.sanitizeName(name, this.nextDefaultPlayerName()),
      seat: 0,
      isHost: true,
      isBot: false,
      ready: true,
      connected: true,
      progress: 0,
      promptIndex: 0,
      wpm: 0,
      accuracy: 100,
      correctChars: 0,
      mistakes: 0,
      finishedAt: null,
      rank: null
    };

    const room: InternalRoom = {
      code,
      phase: 'lobby',
      mode,
      prompts: [],
      totalPrompts: PROMPTS_PER_RACE,
      players: [player],
      countdownSeconds: null,
      startedAt: null,
      maxPlayers: resolvedMax,
      countdownTimer: null,
      botTimer: null,
      raceTimeout: null,
      botOnlyGraceTimer: null,
      cleanupTimer: null,
      recentPromptIds: { ja: [], en: [], code: [] },
      tails: new Map(),
      field: null,
      lastSpeeds: new Map()
    };
    this.assignNextPrompts(room, mode);

    this.rooms.set(code, room);
    this.playerToRoom.set(playerId, code);

    const snapshot = this.toSnapshot(room, playerId);
    this.sink(playerId, { type: 'room_state', room: snapshot });
    return snapshot;
  }

  joinRoom(playerId: string, rawCode: string, name: string): RoomSnapshot | null {
    const code = rawCode.trim().toUpperCase();
    const room = this.rooms.get(code);

    if (!room) {
      this.sink(playerId, {
        type: 'error',
        code: 'ROOM_NOT_FOUND',
        message: '指定されたルームが見つかりません'
      });
      return null;
    }

    if (room.phase !== 'lobby') {
      this.sink(playerId, {
        type: 'error',
        code: 'RACE_IN_PROGRESS',
        message: '対戦がすでに開始されています'
      });
      return null;
    }

    if (room.players.length >= room.maxPlayers) {
      this.sink(playerId, {
        type: 'error',
        code: 'ROOM_FULL',
        message: `このルームは満室（${room.maxPlayers}人）です`
      });
      return null;
    }

    this.leaveRoom(playerId);
    if (room.cleanupTimer) {
      clearTimeout(room.cleanupTimer);
      room.cleanupTimer = null;
    }

    const seat = this.nextAvailableSeat(room);
    const player: PlayerState = {
      id: playerId,
      name: this.sanitizeName(name, this.nextDefaultPlayerName(room)),
      seat,
      isHost: false,
      isBot: false,
      ready: false,
      connected: true,
      progress: 0,
      promptIndex: 0,
      wpm: 0,
      accuracy: 100,
      correctChars: 0,
      mistakes: 0,
      finishedAt: null,
      rank: null
    };

    room.players.push(player);
    room.players.sort((a, b) => a.seat - b.seat);
    this.playerToRoom.set(playerId, code);

    this.broadcast(room, 'room_state');
    return this.toSnapshot(room, playerId);
  }

  quickMatch(playerId: string, name: string, mode: GameMode = 'ja'): RoomSnapshot {
    for (const room of this.rooms.values()) {
      if (room.phase === 'lobby' && room.players.length < room.maxPlayers && room.mode === mode) {
        const joined = this.joinRoom(playerId, room.code, name);
        if (joined) return joined;
      }
    }
    for (const room of this.rooms.values()) {
      if (room.phase === 'lobby' && room.players.length < room.maxPlayers) {
        const joined = this.joinRoom(playerId, room.code, name);
        if (joined) return joined;
      }
    }
    return this.createRoom(playerId, name, mode);
  }

  toggleReady(playerId: string): void {
    const room = this.getRoomByPlayer(playerId);
    if (!room || room.phase !== 'lobby') return;
    const player = room.players.find((p) => p.id === playerId);
    if (!player || player.isHost) return;

    player.ready = !player.ready;
    this.broadcast(room, 'room_state');
  }

  setMode(playerId: string, mode: GameMode): void {
    const room = this.getRoomByPlayer(playerId);
    if (!room || room.phase !== 'lobby') return;
    const player = room.players.find((p) => p.id === playerId);
    if (!player || !player.isHost) return;

    this.assignNextPrompts(room, mode);
    this.broadcast(room, 'room_state');
  }

  setMaxPlayers(playerId: string, rawMax: number): void {
    const room = this.getRoomByPlayer(playerId);
    if (!room || room.phase !== 'lobby') return;
    const host = room.players.find((p) => p.id === playerId);
    if (!host || !host.isHost) return;

    const humanCount = room.players.filter((p) => !p.isBot).length;
    const minAllowed = Math.max(MIN_PLAYERS, humanCount);
    const nextMax = Math.max(minAllowed, Math.min(MAX_PLAYERS_LIMIT, Math.floor(rawMax)));
    room.maxPlayers = nextMax;

    while (room.players.length > nextMax) {
      const lastBotIdx = [...room.players]
        .reverse()
        .findIndex((p) => p.isBot);
      if (lastBotIdx === -1) break;
      const actualIdx = room.players.length - 1 - lastBotIdx;
      room.players.splice(actualIdx, 1);
    }

    this.normalizeSeats(room);
    this.broadcast(room, 'room_state');
  }

  setBotCount(playerId: string, rawCount: number): void {
    const room = this.getRoomByPlayer(playerId);
    if (!room || room.phase !== 'lobby') return;
    const host = room.players.find((p) => p.id === playerId);
    if (!host || !host.isHost) return;

    const humanCount = room.players.filter((p) => !p.isBot).length;
    const maxBots = Math.max(0, room.maxPlayers - humanCount);
    const targetCount = Math.max(0, Math.min(maxBots, Math.floor(rawCount)));

    while (room.players.filter((p) => p.isBot).length < targetCount) {
      const seat = this.nextAvailableSeat(room);
      if (seat === -1) break;
      room.players.push(this.createBotPlayer(room, seat));
    }

    while (room.players.filter((p) => p.isBot).length > targetCount) {
      const revIdx = [...room.players].reverse().findIndex((p) => p.isBot);
      if (revIdx === -1) break;
      room.players.splice(room.players.length - 1 - revIdx, 1);
    }

    this.normalizeSeats(room);
    this.broadcast(room, 'room_state');
  }

  addBot(playerId: string): void {
    const room = this.getRoomByPlayer(playerId);
    if (!room || room.phase !== 'lobby') return;
    const host = room.players.find((p) => p.id === playerId);
    if (!host || !host.isHost) return;

    if (room.players.length >= room.maxPlayers) {
      this.sink(playerId, {
        type: 'error',
        code: 'ROOM_FULL',
        message: `定員${room.maxPlayers}人に達しています`
      });
      return;
    }

    const seat = this.nextAvailableSeat(room);
    room.players.push(this.createBotPlayer(room, seat));
    room.players.sort((a, b) => a.seat - b.seat);
    this.broadcast(room, 'room_state');
  }

  removeBot(playerId: string, botId: string): void {
    const room = this.getRoomByPlayer(playerId);
    if (!room || room.phase !== 'lobby') return;
    const host = room.players.find((p) => p.id === playerId);
    if (!host || !host.isHost) return;

    const idx = room.players.findIndex((p) => p.id === botId && p.isBot);
    if (idx === -1) return;

    room.players.splice(idx, 1);
    this.broadcast(room, 'room_state');
  }

  startRace(playerId: string): void {
    const room = this.getRoomByPlayer(playerId);
    if (!room || room.phase !== 'lobby') return;
    const host = room.players.find((p) => p.id === playerId);
    if (!host || !host.isHost) return;

    const unready = room.players.filter((p) => !p.isBot && !p.isHost && !p.ready);
    if (unready.length > 0) {
      this.sink(playerId, {
        type: 'error',
        code: 'PLAYERS_NOT_READY',
        message: '全員の準備完了を待っています'
      });
      return;
    }

    room.phase = 'countdown';
    room.countdownSeconds = COUNTDOWN_SECONDS;
    for (const p of room.players) {
      p.progress = 0;
      p.promptIndex = 0;
      p.wpm = 0;
      p.accuracy = 100;
      p.correctChars = 0;
      p.mistakes = 0;
      p.finishedAt = null;
      p.rank = null;
    }

    this.broadcast(room, 'countdown_tick');

    room.countdownTimer = setInterval(() => {
      if (!this.rooms.has(room.code) || room.phase !== 'countdown') {
        if (room.countdownTimer) clearInterval(room.countdownTimer);
        return;
      }

      const nextSec = (room.countdownSeconds ?? 1) - 1;
      if (nextSec > 0) {
        room.countdownSeconds = nextSec;
        this.broadcast(room, 'countdown_tick');
      } else {
        if (room.countdownTimer) {
          clearInterval(room.countdownTimer);
          room.countdownTimer = null;
        }
        this.beginRacing(room);
      }
    }, 1000);
  }

  private beginRacing(room: InternalRoom): void {
    room.phase = 'racing';
    room.countdownSeconds = null;
    room.startedAt = Date.now();
    this.broadcast(room, 'race_started');

    if (room.players.some((p) => p.isBot)) {
      room.botTimer = setInterval(() => this.tickBots(room), BOT_TICK_MS);
    }

    room.raceTimeout = setTimeout(() => {
      if (this.rooms.has(room.code) && room.phase === 'racing') {
        this.finalizeRace(room);
      }
    }, MAX_RACE_MS);
  }

  private tickBots(room: InternalRoom): void {
    if (room.phase !== 'racing' || room.startedAt === null) return;
    const elapsedMs = Math.max(1, Date.now() - room.startedAt);
    let changed = false;

    for (const bot of room.players) {
      if (!bot.isBot || bot.finishedAt !== null) continue;
      const targetWpm = bot.botWpm ?? 60;
      const typed = Math.floor(botSpeed(bot) * elapsedMs);
      if (typed >= totalChars(room.prompts.slice(0, FIRST_HALF_COUNT))) {
        this.assignTail(room, bot, elapsedMs);
      }
      const course = this.courseOf(room, bot.id);
      const simulatedChars = Math.min(totalChars(course), typed);
      let index = 0;
      let left = simulatedChars;
      while (index < course.length - 1 && left >= course[index].target.length) {
        left -= course[index].target.length;
        index++;
      }
      const done = room.tails.has(bot.id) && simulatedChars === totalChars(course);
      const nextProgress = done
        ? 100
        : Math.min(
            99,
            Math.floor(((index + left / course[index].target.length) * 100) / room.totalPrompts)
          );

      if (nextProgress !== bot.progress || simulatedChars !== bot.correctChars) {
        const targetAcc = bot.botAccuracy ?? 98;
        const mistakes = Math.round(
          simulatedChars * ((100 - targetAcc) / Math.max(1, targetAcc))
        );
        const attempts = simulatedChars + mistakes;
        bot.correctChars = simulatedChars;
        bot.mistakes = mistakes;
        bot.progress = nextProgress;
        bot.wpm = targetWpm;
        bot.accuracy =
          attempts === 0 ? 100 : Math.round((simulatedChars / attempts) * 100);
        bot.promptIndex = index;
        if (nextProgress >= 100) {
          this.markPlayerFinished(room, bot, Date.now());
        }
        changed = true;
      }
    }

    if (changed) {
      if (this.allActiveFinished(room)) {
        this.finalizeRace(room);
      } else {
        this.broadcast(room, 'room_state');
      }
    }
  }

  updateProgress(
    playerId: string,
    payload: {
      progress: number;
      promptIndex: number;
      wpm: number;
      accuracy: number;
      correctChars: number;
      mistakes: number;
    }
  ): void {
    const room = this.getRoomByPlayer(playerId);
    if (!room || room.phase !== 'racing') return;

    const player = room.players.find((p) => p.id === playerId);
    if (!player || player.finishedAt !== null) return;

    const clampedProgress = Math.max(
      player.progress,
      Math.min(100, Math.round(payload.progress))
    );
    player.progress = clampedProgress;
    player.promptIndex = Math.max(
      player.promptIndex,
      Math.min(room.totalPrompts - 1, Math.max(0, Math.floor(payload.promptIndex)))
    );
    player.wpm = Math.max(0, Math.min(350, Math.round(payload.wpm)));
    player.accuracy = Math.max(0, Math.min(100, Math.round(payload.accuracy)));
    player.correctChars = Math.max(player.correctChars, Math.floor(payload.correctChars));
    player.mistakes = Math.max(player.mistakes, Math.floor(payload.mistakes));

    if (player.promptIndex >= FIRST_HALF_COUNT && room.startedAt !== null) {
      this.assignTail(room, player, Math.max(1, Date.now() - room.startedAt));
    }

    if (clampedProgress >= 100) {
      this.markPlayerFinished(room, player, Date.now());
    }

    if (this.allActiveFinished(room)) {
      this.finalizeRace(room);
    } else {
      this.scheduleBotOnlyFinishIfNeeded(room);
      this.broadcast(room, 'room_state');
    }
  }

  private scheduleBotOnlyFinishIfNeeded(room: InternalRoom): void {
    if (room.phase !== 'racing' || room.botOnlyGraceTimer !== null) return;
    if (!this.allConnectedHumansFinished(room)) return;
    if (!room.players.some((p) => p.isBot && p.finishedAt === null)) return;

    room.botOnlyGraceTimer = setTimeout(() => {
      room.botOnlyGraceTimer = null;
      if (this.rooms.has(room.code) && room.phase === 'racing') {
        this.finalizeRace(room);
      }
    }, BOT_ONLY_GRACE_MS);
  }

  private allConnectedHumansFinished(room: InternalRoom): boolean {
    const humans = room.players.filter((p) => !p.isBot && p.connected);
    return humans.length > 0 && humans.every((p) => p.finishedAt !== null);
  }

  private markPlayerFinished(room: InternalRoom, player: PlayerState, now: number): void {
    if (player.finishedAt !== null) return;
    player.finishedAt = now;
    player.progress = 100;
    const finishedCount = room.players.filter((p) => p.finishedAt !== null).length;
    player.rank = finishedCount;

    if (player.isBot) return;

    // The client's numbers are only for the live view; speed comes from our clock.
    const minutes = Math.max(1 / 60, (now - (room.startedAt ?? now)) / 60_000);
    const attempts = player.correctChars + player.mistakes;
    const wpm = Math.round(player.correctChars / 5 / minutes);
    player.wpm = Math.min(350, wpm);
    player.accuracy = attempts === 0 ? 100 : Math.round((player.correctChars / attempts) * 100);

    const rankable =
      wpm <= MAX_RANKED_WPM &&
      player.accuracy >= MIN_RANKED_ACCURACY &&
      room.tails.has(player.id) &&
      player.correctChars >=
        Math.floor(totalChars(this.courseOf(room, player.id)) * MIN_TYPED_RATIO);

    if (rankable && this.recordStore) {
      this.recordStore.addRecord({
        name: player.name,
        mode: room.mode,
        wpm: player.wpm,
        accuracy: player.accuracy,
        mistakes: player.mistakes,
        recordedAt: now
      });
    }
  }

  private allActiveFinished(room: InternalRoom): boolean {
    const active = room.players.filter((p) => p.connected || p.isBot);
    return active.length > 0 && active.every((p) => p.finishedAt !== null);
  }

  private finalizeRace(room: InternalRoom): void {
    if (room.phase === 'finished') return;
    if (room.botTimer) {
      clearInterval(room.botTimer);
      room.botTimer = null;
    }
    if (room.raceTimeout) {
      clearTimeout(room.raceTimeout);
      room.raceTimeout = null;
    }
    if (room.botOnlyGraceTimer) {
      clearTimeout(room.botOnlyGraceTimer);
      room.botOnlyGraceTimer = null;
    }

    // Assign remaining ranks by progress desc, then mistakes asc
    const unfinished = room.players
      .filter((p) => p.rank === null)
      .sort((a, b) => b.progress - a.progress || a.mistakes - b.mistakes);

    let nextRank = room.players.filter((p) => p.rank !== null).length + 1;
    for (const p of unfinished) {
      p.rank = nextRank++;
    }

    room.phase = 'finished';
    this.broadcast(room, 'race_finished');
  }

  rematch(playerId: string): void {
    const room = this.getRoomByPlayer(playerId);
    if (!room || room.phase !== 'finished') return;
    const host = room.players.find((p) => p.id === playerId);
    if (!host || !host.isHost) return;

    room.phase = 'lobby';
    this.assignNextPrompts(room, room.mode);
    room.startedAt = null;
    room.countdownSeconds = null;

    // Remove disconnected humans during rematch reset
    room.players = room.players.filter((p) => p.isBot || p.connected);
    for (const p of room.players) {
      p.progress = 0;
      p.promptIndex = 0;
      p.wpm = 0;
      p.accuracy = 100;
      p.correctChars = 0;
      p.mistakes = 0;
      p.finishedAt = null;
      p.rank = null;
      p.ready = p.isHost || p.isBot;
    }

    this.broadcast(room, 'room_state');
  }

  leaveRoom(playerId: string): void {
    const code = this.playerToRoom.get(playerId);
    if (!code) return;
    this.playerToRoom.delete(playerId);

    const room = this.rooms.get(code);
    if (!room) return;

    const player = room.players.find((p) => p.id === playerId);
    if (!player) return;

    if (room.phase === 'lobby' || room.phase === 'finished') {
      room.players = room.players.filter((p) => p.id !== playerId);
    } else {
      player.connected = false;
    }

    // Reassign host if needed
    if (player.isHost) {
      player.isHost = false;
      const nextHost = room.players.find((p) => !p.isBot && p.connected);
      if (nextHost) {
        nextHost.isHost = true;
        nextHost.ready = true;
      }
    }

    const connectedHumans = room.players.filter((p) => !p.isBot && p.connected);
    if (connectedHumans.length === 0) {
      if (room.phase === 'lobby' || room.phase === 'finished') {
        this.clearRoomTimers(room);
        this.rooms.delete(code);
        return;
      }
      room.cleanupTimer = setTimeout(() => {
        const current = this.rooms.get(code);
        if (!current) return;
        const stillEmpty = current.players.every((p) => p.isBot || !p.connected);
        if (stillEmpty) {
          this.clearRoomTimers(current);
          this.rooms.delete(code);
        }
      }, EMPTY_ROOM_TTL_MS);
      return;
    }

    if (room.phase === 'racing' && this.allActiveFinished(room)) {
      this.finalizeRace(room);
    } else {
      if (room.phase === 'racing') {
        this.scheduleBotOnlyFinishIfNeeded(room);
      }
      this.broadcast(room, 'room_state');
    }
  }

  getRoomByPlayer(playerId: string): InternalRoom | undefined {
    const code = this.playerToRoom.get(playerId);
    if (!code) return undefined;
    return this.rooms.get(code);
  }

  disposeAll(): void {
    for (const room of this.rooms.values()) {
      this.clearRoomTimers(room);
    }
    this.rooms.clear();
    this.playerToRoom.clear();
  }
}
