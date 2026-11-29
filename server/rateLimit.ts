/** Token bucket per key: `burst` requests at once, refilled at `perSecond`. */
export function createLimiter(burst: number, perSecond: number) {
  const buckets = new Map<string, { tokens: number; at: number }>();
  const refilled = (key: string, now: number) => {
    const b = buckets.get(key);
    return b ? Math.min(burst, b.tokens + ((now - b.at) / 1000) * perSecond) : burst;
  };

  return {
    allow(key: string): boolean {
      const now = Date.now();
      const tokens = refilled(key, now);
      buckets.set(key, { tokens: tokens >= 1 ? tokens - 1 : tokens, at: now });
      return tokens >= 1;
    },
    /** Drops keys that have fully recovered. */
    prune(): void {
      const now = Date.now();
      for (const key of buckets.keys()) {
        if (refilled(key, now) >= burst) buckets.delete(key);
      }
    }
  };
}
