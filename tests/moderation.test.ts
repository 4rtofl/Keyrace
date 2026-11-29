import { afterEach, describe, expect, it, vi } from 'vitest';
import { isBlockedName } from '../server/nameFilter.js';
import { createLimiter } from '../server/rateLimit.js';

describe('isBlockedName', () => {
  it.each(['ちんこ', 'チ ン コ', 'ﾁﾝｺ', 'う・ん・こ', 'FuCk', 'f.u.c.k', 'b1tch', '運営です', 'しね', 'example.com'])(
    'blocks %s',
    (name) => {
      expect(isBlockedName(name)).toBe(true);
    }
  );

  it.each(['', 'ゆう', 'プレイヤー1', 'たのしね', 'ashita', 'grape', 'Dickens', 'Essex', 'タイピング王'])(
    'allows %s',
    (name) => {
      expect(isBlockedName(name)).toBe(false);
    }
  );
});

describe('createLimiter', () => {
  afterEach(() => vi.useRealTimers());

  it('allows a burst, then refills over time, per key', () => {
    vi.useFakeTimers();
    const limiter = createLimiter(2, 1);
    expect([limiter.allow('a'), limiter.allow('a'), limiter.allow('a')]).toEqual([true, true, false]);
    expect(limiter.allow('b')).toBe(true);
    vi.advanceTimersByTime(1000);
    expect([limiter.allow('a'), limiter.allow('a')]).toEqual([true, false]);
  });
});
