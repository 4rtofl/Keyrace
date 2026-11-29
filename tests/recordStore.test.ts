import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { RecordStore } from '../server/recordStore.js';

describe('RecordStore', () => {
  const tempDirs: string[] = [];

  function makeTempFile(): string {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'keyrace-test-'));
    tempDirs.push(dir);
    return path.join(dir, 'records.json');
  }

  afterEach(() => {
    for (const dir of tempDirs.splice(0)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('persists records and sorts leaderboard by wpm desc then accuracy desc', () => {
    const file = makeTempFile();
    const store = new RecordStore(file);

    store.addRecord({ name: 'Taro', mode: 'ja', wpm: 72, accuracy: 96, mistakes: 4, recordedAt: 100 });
    store.addRecord({ name: 'Hanako', mode: 'ja', wpm: 95, accuracy: 92, mistakes: 8, recordedAt: 200 });
    store.addRecord({ name: 'Ken', mode: 'ja', wpm: 95, accuracy: 98, mistakes: 2, recordedAt: 150 });
    store.addRecord({ name: 'Other', mode: 'en', wpm: 120, accuracy: 99, mistakes: 1, recordedAt: 300 });

    const reloaded = new RecordStore(file);
    const jaBoard = reloaded.getLeaderboard('ja', 10);
    expect(jaBoard.map((r) => r.name)).toEqual(['Ken', 'Hanako', 'Taro']);
    expect(reloaded.getTotalCount('ja')).toBe(3);
    expect(reloaded.getTotalCount()).toBe(4);
  });

  it('picks bot profile from stored mode records', () => {
    const file = makeTempFile();
    const store = new RecordStore(file);

    expect(store.pickBotProfile('code')).toBeNull();

    store.addRecord({ name: 'RealUser', mode: 'code', wpm: 88, accuracy: 94, mistakes: 5 });
    const profile = store.pickBotProfile('code');
    expect(profile).toEqual({ wpm: 88, accuracy: 94, basedOnRecord: true });
  });
});
