import { randomInt, randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { GameMode, PlayRecord } from '../src/shared/types.js';

import { isBlockedName } from './nameFilter.js';

/** Faster than this over a whole race is not a human typing. */
export const MAX_RANKED_WPM = 300;
const MAX_RECORDS = 2000;
const KEEP_TOP_PER_MODE = 50;

export interface BotProfile {
  wpm: number;
  accuracy: number;
  basedOnRecord: boolean;
}

export interface AddRecordInput {
  name: string;
  mode: GameMode;
  wpm: number;
  accuracy: number;
  mistakes: number;
  recordedAt?: number;
}

// Also applied when reading, so records saved before these rules are hidden too.
function isListable(r: PlayRecord): boolean {
  return r.wpm <= MAX_RANKED_WPM && !isBlockedName(r.name);
}

export class RecordStore {
  private filePath: string;
  private records: PlayRecord[] = [];

  constructor(filePath?: string) {
    const baseDir = process.env.DATA_DIR ?? path.resolve('data');
    this.filePath = filePath ?? path.join(baseDir, 'records.json');
    this.load();
  }

  private load(): void {
    try {
      if (!fs.existsSync(this.filePath)) {
        this.records = [];
        return;
      }
      const raw = fs.readFileSync(this.filePath, 'utf8');
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) {
        this.records = [];
        return;
      }
      this.records = parsed.filter(
        (item): item is PlayRecord =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as PlayRecord).id === 'string' &&
          typeof (item as PlayRecord).name === 'string' &&
          ((item as PlayRecord).mode === 'ja' ||
            (item as PlayRecord).mode === 'en' ||
            (item as PlayRecord).mode === 'code') &&
          typeof (item as PlayRecord).wpm === 'number' &&
          typeof (item as PlayRecord).accuracy === 'number'
      );
    } catch {
      this.records = [];
    }
  }

  private persist(): void {
    const dir = path.dirname(this.filePath);
    fs.mkdirSync(dir, { recursive: true });
    const tmpPath = `${this.filePath}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(this.records, null, 2), 'utf8');
    fs.renameSync(tmpPath, this.filePath);
  }

  private pruneIfNeeded(): void {
    if (this.records.length <= MAX_RECORDS) return;

    const protectedIds = new Set<string>();
    for (const mode of ['ja', 'en', 'code'] as const) {
      const top = this.getLeaderboard(mode, KEEP_TOP_PER_MODE);
      for (const r of top) protectedIds.add(r.id);
    }

    const protectedRecords = this.records.filter((r) => protectedIds.has(r.id));
    const others = this.records
      .filter((r) => !protectedIds.has(r.id))
      .sort((a, b) => b.recordedAt - a.recordedAt);

    const remainingSlots = Math.max(0, MAX_RECORDS - protectedRecords.length);
    this.records = [...protectedRecords, ...others.slice(0, remainingSlots)];
  }

  addRecord(input: AddRecordInput): PlayRecord {
    const cleanName = input.name.trim().replace(/\s+/g, ' ').slice(0, 16) || 'Player';
    const record: PlayRecord = {
      id: randomUUID(),
      name: cleanName,
      mode: input.mode,
      wpm: Math.max(1, Math.min(350, Math.round(input.wpm))),
      accuracy: Math.max(0, Math.min(100, Math.round(input.accuracy))),
      mistakes: Math.max(0, Math.floor(input.mistakes)),
      recordedAt: input.recordedAt ?? Date.now()
    };

    this.records.push(record);
    this.pruneIfNeeded();
    this.persist();
    return record;
  }

  getLeaderboard(mode: GameMode, limit: number = 10): PlayRecord[] {
    const cappedLimit = Math.max(1, Math.min(50, Math.floor(limit)));
    return this.records
      .filter((r) => r.mode === mode && isListable(r))
      .sort(
        (a, b) =>
          b.wpm - a.wpm ||
          b.accuracy - a.accuracy ||
          b.recordedAt - a.recordedAt
      )
      .slice(0, cappedLimit)
      .map((r) => ({ ...r }));
  }

  getTotalCount(mode?: GameMode): number {
    if (!mode) return this.records.length;
    return this.records.filter((r) => r.mode === mode).length;
  }

  pickBotProfile(mode: GameMode): BotProfile | null {
    const listable = this.records.filter(isListable);
    const modePool = listable.filter((r) => r.mode === mode);
    const pool = modePool.length > 0 ? modePool : listable;
    if (pool.length === 0) return null;

    const chosen = pool[randomInt(pool.length)];
    return {
      wpm: Math.max(15, Math.min(250, chosen.wpm)),
      accuracy: Math.max(60, Math.min(100, chosen.accuracy)),
      basedOnRecord: true
    };
  }
}
