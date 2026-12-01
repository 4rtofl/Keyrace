import { describe, expect, it } from 'vitest';
import { pickTail, promptLoad, referenceSpeed, strength } from '../server/catchUp.js';
import { getPromptPool } from '../src/shared/prompts.js';

describe('catch-up', () => {
  it('compares each speed with the middle of the field', () => {
    expect(referenceSpeed([120, 40, 60])).toBe(60);
    expect(referenceSpeed([80, 120])).toBeCloseTo(Math.sqrt(80 * 120));
    expect(referenceSpeed([70])).toBe(70);
  });

  it('leaves close players alone and caps large gaps', () => {
    expect(strength(76, Math.sqrt(74 * 76))).toBe(1);
    expect(strength(120, 98)).toBeGreaterThan(1.1);
    expect(strength(80, 98)).toBeLessThan(0.9);
    expect(strength(300, 50)).toBe(1.4);
    expect(strength(10, 100)).toBe(0.7);
  });

  it.each(['ja', 'en', 'code'] as const)('deals four distinct prompts matching the weight in %s', (mode) => {
    const pool = getPromptPool(mode);
    const medium = pool.filter((p) => p.difficulty === 'medium');
    const standard = (4 * medium.reduce((sum, p) => sum + promptLoad(p), 0)) / medium.length;
    const average = (wanted: number) => {
      let total = 0;
      for (let i = 0; i < 100; i++) {
        const tail = pickTail(pool, wanted);
        expect(new Set(tail.map((p) => p.id)).size).toBe(4);
        total += tail.reduce((sum, p) => sum + promptLoad(p), 0);
      }
      return total / 100 / standard;
    };

    expect(average(0.7)).toBeLessThan(0.82);
    expect(Math.abs(average(1) - 1)).toBeLessThan(0.03);
    // English has no prompt between medium and hard lengths, so this lands a little low.
    expect(average(1.2)).toBeGreaterThan(1.1);
    expect(average(1.2)).toBeLessThan(1.25);
    expect(average(1.4)).toBeGreaterThan(1.3);
  });
});
