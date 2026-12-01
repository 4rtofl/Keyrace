import { describe, expect, it } from 'vitest';
import {
  ADAPTIVE_POOL_SIZE,
  FIRST_HALF_COUNT,
  getPromptPool,
  pickPrompts,
  pickRacePrompts,
  PROMPTS_PER_RACE
} from '../src/shared/prompts.js';
import { RomajiEngine } from '../src/shared/romaji.js';

describe('Prompt pools, difficulties, ruby & adaptive picker', () => {
  it('provides at least 100 unique prompts per mode with clear easy < medium < hard scaling', () => {
    for (const mode of ['ja', 'en', 'code'] as const) {
      const pool = getPromptPool(mode);
      expect(pool.length).toBeGreaterThanOrEqual(100);

      const ids = new Set(pool.map((p) => p.id));
      const displays = new Set(pool.map((p) => p.display));
      expect(ids.size).toBe(pool.length);
      expect(displays.size).toBe(pool.length);

      const byTier = {
        easy: pool.filter((p) => p.difficulty === 'easy'),
        medium: pool.filter((p) => p.difficulty === 'medium'),
        hard: pool.filter((p) => p.difficulty === 'hard')
      };

      expect(byTier.easy.length).toBeGreaterThanOrEqual(30);
      expect(byTier.medium.length).toBeGreaterThanOrEqual(30);
      expect(byTier.hard.length).toBeGreaterThanOrEqual(30);

      const avgLen = (arr: typeof byTier.easy) =>
        arr.reduce((sum, item) => sum + item.target.length, 0) / arr.length;
      expect(avgLen(byTier.easy)).toBeLessThan(avgLen(byTier.medium));
      expect(avgLen(byTier.medium)).toBeLessThan(avgLen(byTier.hard));
    }
  });

  it('validates every Japanese prompt kana and ruby annotation', () => {
    const jaPool = getPromptPool('ja');
    for (const item of jaPool) {
      expect(item.kana).toBeDefined();
      expect(item.kana).toMatch(/^[ぁ-んー]+$/);

      if (item.ruby) {
        const plainFromRuby = item.ruby.replace(/\{([^|{}]+)\|([^|{}]+)\}/g, '$1');
        expect(plainFromRuby).toBe(item.display);
      }

      const engine = new RomajiEngine(item.kana!);
      const guide = engine.remainingGuide;
      expect(guide.length).toBeGreaterThan(0);

      for (const ch of guide) {
        const res = engine.inputKey(ch);
        expect(res.accepted).toBe(true);
      }
      expect(engine.isFinished).toBe(true);
      // Bot pacing and the ranking guard count characters from `target`.
      expect(item.target).toBe(guide);
    }
  });

  it('validates every English and Code prompt has printable ASCII targets', () => {
    for (const mode of ['en', 'code'] as const) {
      for (const item of getPromptPool(mode)) {
        expect(item.target).toBe(item.display);
        expect(item.target.length).toBeGreaterThanOrEqual(12);
        expect(item.target).toMatch(/^[\x20-\x7e]+$/);
      }
    }
  });

  it('pickRacePrompts deals easy-only initial prompts and disjoint adaptive pools', () => {
    for (const mode of ['ja', 'en', 'code'] as const) {
      const { firstHalf, secondHalfPools } = pickRacePrompts(mode);
      expect(firstHalf).toHaveLength(FIRST_HALF_COUNT);
      for (const item of firstHalf) {
        expect(item.difficulty).toBe('easy');
      }

      const firstIds = new Set(firstHalf.map((p) => p.id));
      for (const tier of ['easy', 'medium', 'hard'] as const) {
        expect(secondHalfPools[tier]).toHaveLength(ADAPTIVE_POOL_SIZE);
        for (const item of secondHalfPools[tier]) {
          expect(item.difficulty).toBe(tier);
          expect(firstIds.has(item.id)).toBe(false);
        }
      }
    }
  });

  it('excludes recently used prompt IDs until pool exhaustion', () => {
    const first = pickPrompts('code', PROMPTS_PER_RACE);
    const excluded = new Set(first.map((p) => p.id));
    const second = pickPrompts('code', PROMPTS_PER_RACE, excluded);
    expect(second).toHaveLength(PROMPTS_PER_RACE);
    for (const item of second) {
      expect(excluded.has(item.id)).toBe(false);
    }
  });
});
