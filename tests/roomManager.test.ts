import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { promptLoad } from '../server/catchUp.js';
import { RecordStore } from '../server/recordStore.js';
import { RoomManager } from '../server/roomManager.js';
import type { ServerMessage } from '../src/shared/types.js';

describe('RoomManager', () => {
  let messages: Array<{ playerId: string; msg: ServerMessage }>;
  let manager: RoomManager;

  beforeEach(() => {
    vi.useFakeTimers();
    messages = [];
    manager = new RoomManager((playerId, msg) => {
      messages.push({ playerId, msg });
    });
  });

  afterEach(() => {
    manager.disposeAll();
    vi.useRealTimers();
  });

  it('creates a room with configurable maxPlayers up to 8 and rejects overflow with ROOM_FULL', () => {
    const room = manager.createRoom('p1', 'Alice', 'ja', 4);
    expect(room.players).toHaveLength(1);
    expect(room.maxPlayers).toBe(4);
    expect(room.players[0].isHost).toBe(true);

    expect(manager.joinRoom('p2', room.code, 'Bob')?.players).toHaveLength(2);
    expect(manager.joinRoom('p3', room.code, 'Carol')?.players).toHaveLength(3);
    expect(manager.joinRoom('p4', room.code, 'Dave')?.players).toHaveLength(4);

    const fifth = manager.joinRoom('p5', room.code, 'Eve');
    expect(fifth).toBeNull();
    const err = messages.findLast((m) => m.playerId === 'p5')?.msg;
    expect(err).toEqual({
      type: 'error',
      code: 'ROOM_FULL',
      message: 'このルームは満室（4人）です'
    });

    // Expanding to 8 allows up to 8 players and rejects the 9th
    manager.setMaxPlayers('p1', 8);
    expect(manager.getRoomByPlayer('p1')?.maxPlayers).toBe(8);
    for (let i = 5; i <= 8; i++) {
      expect(manager.joinRoom(`p${i}`, room.code, `P${i}`)?.players).toHaveLength(i);
    }
    const ninth = manager.joinRoom('p9', room.code, 'P9');
    expect(ninth).toBeNull();
  });

  it('allows host to set bot count dynamically within room capacity', () => {
    const room = manager.createRoom('p1', 'Host', 'ja', 6);
    manager.setBotCount('p1', 4);
    const withBots = manager.getRoomByPlayer('p1');
    expect(withBots?.players).toHaveLength(5);
    const botNames = withBots?.players.filter((p) => p.isBot).map((p) => p.name);
    expect(new Set(botNames).size).toBe(4);

    // Shrinking maxPlayers trims excess bots safely
    manager.setMaxPlayers('p1', 3);
    const shrunk = manager.getRoomByPlayer('p1');
    expect(shrunk?.maxPlayers).toBe(3);
    expect(shrunk?.players).toHaveLength(3);

    manager.setBotCount('p1', 0);
    expect(manager.getRoomByPlayer('p1')?.players).toHaveLength(1);
  });

  it('assigns プレイヤー1, プレイヤー2 sequentially when nicknames are empty', () => {
    const room = manager.createRoom('p1', '   ', 'ja');
    expect(room.players[0].name).toBe('プレイヤー1');

    const joined2 = manager.joinRoom('p2', room.code, '');
    expect(joined2?.players[1].name).toBe('プレイヤー2');

    const joined3 = manager.joinRoom('p3', room.code, '  ');
    expect(joined3?.players[2].name).toBe('プレイヤー3');
  });

  it('adds bots, runs countdown, finishes race, and supports rematch', () => {
    const room = manager.createRoom('p1', 'Host', 'en');
    manager.addBot('p1');
    expect(manager.getRoomByPlayer('p1')?.players).toHaveLength(2);

    manager.startRace('p1');
    expect(manager.getRoomByPlayer('p1')?.phase).toBe('countdown');

    vi.advanceTimersByTime(3000);
    expect(manager.getRoomByPlayer('p1')?.phase).toBe('racing');

    manager.updateProgress('p1', {
      progress: 100,
      promptIndex: 9,
      wpm: 92,
      accuracy: 99,
      correctChars: 180,
      mistakes: 2
    });

    // Once the sole human finishes, remaining slow bots are finalized after 3s grace
    vi.advanceTimersByTime(3_000);
    const finished = manager.getRoomByPlayer('p1');
    expect(finished?.phase).toBe('finished');
    const hostPlayer = finished?.players.find((p) => p.id === 'p1');
    expect(hostPlayer?.rank).toBe(1);
    const botPlayer = finished?.players.find((p) => p.isBot);
    expect(botPlayer?.rank).toBe(2);

    manager.rematch('p1');
    const reset = manager.getRoomByPlayer('p1');
    expect(reset?.phase).toBe('lobby');
    expect(reset?.players.every((p) => p.progress === 0 && p.rank === null)).toBe(true);
  });

  const progress = (promptIndex: number) => ({
    progress: promptIndex * 10,
    promptIndex,
    wpm: 0,
    accuracy: 100,
    correctChars: promptIndex * 25,
    mistakes: 0
  });
  const load = (id: string) =>
    manager.getRoomByPlayer(id)!.tails.get(id)!.reduce((sum, p) => sum + promptLoad(p), 0);
  const lastRoomFor = (id: string) => {
    const msg = messages.filter((m) => m.playerId === id && m.msg.type !== 'error').at(-1)!.msg;
    return (msg as Extract<ServerMessage, { type: 'room_state' }>).room;
  };
  const startDuel = () => {
    const { code } = manager.createRoom('fast', 'Fast', 'en');
    manager.joinRoom('slow', code, 'Slow');
    manager.toggleReady('slow');
    manager.startRace('fast');
    vi.advanceTimersByTime(3_000);
  };

  it('deals each player a private tail weighted by pace, and hides the other positions', () => {
    startDuel();
    vi.advanceTimersByTime(10_000);
    manager.updateProgress('slow', progress(2));
    expect(lastRoomFor('fast').positionsHidden).toBe(false);
    expect(lastRoomFor('fast').players.find((p) => p.id === 'slow')?.progress).toBe(20);

    manager.updateProgress('fast', progress(5));
    expect(lastRoomFor('fast').prompts).toHaveLength(10);
    expect(lastRoomFor('slow').prompts).toHaveLength(6);
    expect(lastRoomFor('slow').positionsHidden).toBe(true);
    const seen = lastRoomFor('slow').players;
    expect(seen.find((p) => p.id === 'fast')).toMatchObject({ progress: 0, correctChars: 0 });
    expect(seen.find((p) => p.id === 'slow')?.progress).toBe(20);

    vi.advanceTimersByTime(15_000);
    manager.updateProgress('slow', progress(5));
    expect(lastRoomFor('slow').prompts).toHaveLength(10);
    // 2.5x the pace: far outside the spread that chance can bridge
    expect(load('fast')).toBeGreaterThan(load('slow') * 1.2);

    manager.updateProgress('fast', { ...progress(9), progress: 100 });
    manager.updateProgress('slow', { ...progress(9), progress: 100 });
    expect(lastRoomFor('slow').players.every((p) => p.rank !== null && p.progress === 100)).toBe(true);

    manager.rematch('fast');
    expect(manager.getRoomByPlayer('fast')!.tails.size).toBe(0);
    expect(lastRoomFor('slow').positionsHidden).toBe(false);
  });

  it('gives the standard course to someone who had not typed when pace was measured', () => {
    startDuel();
    vi.advanceTimersByTime(10_000);
    manager.updateProgress('fast', progress(5));
    expect(manager.getRoomByPlayer('fast')!.field!.measured.has('slow')).toBe(false);
    vi.advanceTimersByTime(60_000);
    manager.updateProgress('slow', progress(5));
    expect(manager.getRoomByPlayer('slow')!.tails.get('slow')!.map((p) => p.difficulty)).toEqual(
      Array(4).fill('medium')
    );
  });

  it('runs a bot over its own course and lets it set the split', () => {
    manager.createRoom('p1', 'Host', 'code');
    manager.addBot('p1');
    manager.startRace('p1');
    vi.advanceTimersByTime(3_000 + 120_000);

    const room = manager.getRoomByPlayer('p1')!;
    const bot = room.players.find((p) => p.isBot)!;
    expect(room.field).not.toBeNull();
    expect(bot.correctChars).toBe(
      [...room.prompts, ...room.tails.get(bot.id)!].reduce((sum, p) => sum + p.target.length, 0)
    );
    expect(bot.progress).toBe(100);
  });

  it('transfers host when the host leaves a lobby', () => {
    const room = manager.createRoom('p1', 'Host', 'ja');
    manager.joinRoom('p2', room.code, 'Guest');
    manager.leaveRoom('p1');

    const updated = manager.getRoomByPlayer('p2');
    expect(updated?.players).toHaveLength(1);
    expect(updated?.players[0].id).toBe('p2');
    expect(updated?.players[0].isHost).toBe(true);
  });

  it('saves finished human record and spawns bots with dummy names from saved stats', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'keyrace-rm-'));
    try {
      const store = new RecordStore(path.join(tmpDir, 'records.json'));
      const recordedManager = new RoomManager((playerId, msg) => {
        messages.push({ playerId, msg });
      }, store);

      recordedManager.createRoom('p1', 'SecretPlayer', 'ja');
      recordedManager.startRace('p1');
      // 300 correct keys in 32.1s is 112 WPM
      vi.advanceTimersByTime(3000 + 32_143);
      recordedManager.updateProgress('p1', {
        progress: 100,
        promptIndex: 9,
        wpm: 112,
        accuracy: 93,
        correctChars: 300,
        mistakes: 23
      });

      const board = store.getLeaderboard('ja', 10);
      expect(board).toHaveLength(1);
      expect(board[0].name).toBe('SecretPlayer');
      expect(board[0].wpm).toBe(112);
      expect(board[0].accuracy).toBe(93);

      recordedManager.rematch('p1');
      recordedManager.addBot('p1');
      const room = recordedManager.getRoomByPlayer('p1');
      const bot = room?.players.find((p) => p.isBot);
      expect(bot).toBeDefined();
      expect(bot?.name).toBe('Ghost Alpha');
      expect(bot?.name).not.toContain('SecretPlayer');
      expect(bot?.botWpm).toBe(112);
      expect(bot?.botAccuracy).toBe(93);

      // Run a race with the record-based bot and verify accuracy matches correctChars / attempts
      recordedManager.startRace('p1');
      vi.advanceTimersByTime(3000 + 240_000);
      const finishedBot = recordedManager
        .getRoomByPlayer('p1')
        ?.players.find((p) => p.isBot);
      expect(finishedBot?.finishedAt).not.toBeNull();
      const expectedAcc = Math.round(
        (finishedBot!.correctChars / (finishedBot!.correctChars + finishedBot!.mistakes)) * 100
      );
      expect(finishedBot?.accuracy).toBe(expectedAcc);
      expect(finishedBot?.accuracy).toBeGreaterThanOrEqual(92);
      expect(finishedBot?.accuracy).toBeLessThanOrEqual(94);

      recordedManager.disposeAll();
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it.each([
    ['finished faster than a human can type', 1_000, 300, 0],
    ['claims completion without typing the prompts', 60_000, 10, 0],
    ['mashed keys', 60_000, 300, 900]
  ])('does not rank a run that %s', (_label, elapsedMs, correctChars, mistakes) => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'keyrace-rm-'));
    const store = new RecordStore(path.join(tmpDir, 'records.json'));
    const recorded = new RoomManager(() => {}, store);
    recorded.createRoom('p1', 'Host', 'ja');
    recorded.startRace('p1');
    vi.advanceTimersByTime(3000 + elapsedMs);
    recorded.updateProgress('p1', {
      progress: 100,
      promptIndex: 9,
      wpm: 90,
      accuracy: 100,
      correctChars,
      mistakes
    });

    expect(store.getTotalCount()).toBe(0);
    recorded.disposeAll();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('hides already saved records with a blocked name or impossible speed', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'keyrace-rm-'));
    const store = new RecordStore(path.join(tmpDir, 'records.json'));
    for (const [name, wpm] of [['ok', 80], ['fuck', 90], ['cheat', 350]] as const) {
      store.addRecord({ name, mode: 'ja', wpm, accuracy: 99, mistakes: 0 });
    }

    expect(store.getLeaderboard('ja').map((r) => r.name)).toEqual(['ok']);
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });
});
