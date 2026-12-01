import { secureShuffle } from '../src/shared/prompts.js';
import type { PromptDifficulty, PromptItem } from '../src/shared/types.js';

export const TAIL_COUNT = 4;

// Time per character relative to an easy prompt. Assumed, not yet measured from play.
const WEIGHT: Record<PromptDifficulty, number> = { easy: 1, medium: 1.1, hard: 1.2 };

/** Mixes for a player's last four prompts, lightest first. */
const RUNGS: PromptDifficulty[][] = [
  ['easy', 'easy', 'medium', 'medium'],
  ['easy', 'medium', 'medium', 'medium'],
  ['medium', 'medium', 'medium', 'medium'],
  ['medium', 'medium', 'medium', 'hard'],
  ['medium', 'medium', 'hard', 'hard']
];

const EXPONENT = 0.6;
const MIN_STRENGTH = 0.7;
const MAX_STRENGTH = 1.4;
const SAME_PACE = 0.03;
const TRIALS = 200;
const CLOSE_ENOUGH = 0.02;

export function promptLoad(prompt: PromptItem): number {
  return prompt.target.length * WEIGHT[prompt.difficulty];
}

/** Median; the geometric mean of the middle two when the field is even. */
export function referenceSpeed(speeds: readonly number[]): number {
  const sorted = [...speeds].sort((a, b) => a - b);
  const middle = (sorted.length - 1) / 2;
  return Math.sqrt(sorted[Math.floor(middle)] * sorted[Math.ceil(middle)]);
}

/** How heavy a player's last prompts are, relative to four medium ones. */
export function strength(speed: number, reference: number): number {
  const raw = Math.min(MAX_STRENGTH, Math.max(MIN_STRENGTH, (speed / reference) ** EXPONENT));
  return Math.abs(raw - 1) < SAME_PACE ? 1 : raw;
}

// Shuffles only as far as needed. This runs up to 200 times per player, where shuffling
// whole tiers with the crypto source took long enough to stall the server.
function draw<T>(items: readonly T[], count: number): T[] {
  const copy = [...items];
  for (let i = 0; i < count; i++) {
    const j = i + Math.floor(Math.random() * (copy.length - i));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

export function pickTail(
  pool: readonly PromptItem[],
  wanted: number,
  random: () => number = Math.random
): PromptItem[] {
  const tier = (difficulty: PromptDifficulty) => pool.filter((p) => p.difficulty === difficulty);
  const meanLoad = (difficulty: PromptDifficulty) => {
    const items = tier(difficulty);
    return items.reduce((sum, p) => sum + promptLoad(p), 0) / items.length;
  };

  const budget = wanted * TAIL_COUNT * meanLoad('medium');
  const nominal = RUNGS.map((rung) => rung.reduce((sum, d) => sum + meanLoad(d), 0));
  const above = nominal.findIndex((load) => load >= budget);
  let rung = above === -1 ? RUNGS.length - 1 : above;
  // Chance decides between the two neighbouring mixes, so that no speed is a
  // threshold worth slowing down for.
  if (above > 0) {
    const share = (budget - nominal[above - 1]) / (nominal[above] - nominal[above - 1]);
    if (random() >= share) rung = above - 1;
  }

  let best: PromptItem[] = [];
  let bestError = Infinity;
  // Stops at the first close set; always taking the closest would repeat the same prompts.
  for (let trial = 0; trial < TRIALS && bestError > budget * CLOSE_ENOUGH; trial++) {
    const drawn = (['easy', 'medium', 'hard'] as const).flatMap((d) =>
      draw(tier(d), RUNGS[rung].filter((x) => x === d).length)
    );
    const error = Math.abs(drawn.reduce((sum, p) => sum + promptLoad(p), 0) - budget);
    if (error < bestError) {
      best = drawn;
      bestError = error;
    }
  }
  return secureShuffle(best);
}
