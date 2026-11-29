import { describe, expect, it } from 'vitest';
import { RomajiEngine } from '../src/shared/romaji.js';

function typeWord(engine: RomajiEngine, input: string): boolean {
  for (const ch of input) {
    const res = engine.inputKey(ch);
    if (!res.accepted) return false;
  }
  return engine.isFinished;
}

describe('RomajiEngine', () => {
  it('accepts si and shi variants', () => {
    expect(typeWord(new RomajiEngine('し'), 'si')).toBe(true);
    expect(typeWord(new RomajiEngine('し'), 'shi')).toBe(true);
  });

  it('accepts ti/chi, tu/tsu, hu/fu, zi/ji', () => {
    expect(typeWord(new RomajiEngine('ちつふじ'), 'tituhuzi')).toBe(true);
    expect(typeWord(new RomajiEngine('ちつふじ'), 'chitsufuji')).toBe(true);
  });

  it('accepts youon variants like sha/sya and cha/tya', () => {
    expect(typeWord(new RomajiEngine('しゃちゃじゃ'), 'syatyazya')).toBe(true);
    expect(typeWord(new RomajiEngine('しゃちゃじゃ'), 'shachaja')).toBe(true);
  });

  it('handles sokuon (っ) via doubled consonant and ltu/xtu', () => {
    expect(typeWord(new RomajiEngine('まって'), 'matte')).toBe(true);
    expect(typeWord(new RomajiEngine('まって'), 'maltute')).toBe(true);
    expect(typeWord(new RomajiEngine('きって'), 'kixtute')).toBe(true);
    expect(typeWord(new RomajiEngine('こっち'), 'kocchi')).toBe(true);
    expect(typeWord(new RomajiEngine('こっち'), 'kotti')).toBe(true);
  });

  it('handles ん with single n before consonants and nn before vowels/y/n/end', () => {
    expect(typeWord(new RomajiEngine('かんたん'), 'kantann')).toBe(true);
    expect(typeWord(new RomajiEngine('かんたん'), 'kanntann')).toBe(true);
    expect(typeWord(new RomajiEngine('こんや'), 'konnya')).toBe(true);

    const eng = new RomajiEngine('こんや');
    expect(eng.inputKey('k').accepted).toBe(true);
    expect(eng.inputKey('o').accepted).toBe(true);
    expect(eng.inputKey('n').accepted).toBe(true);
    // Single n before y must be rejected
    expect(eng.inputKey('y').accepted).toBe(false);
    expect(eng.inputKey('n').accepted).toBe(true);
    expect(eng.inputKey('y').accepted).toBe(true);
    expect(eng.inputKey('a').completed).toBe(true);
  });

  it('does not advance state on mistake', () => {
    const eng = new RomajiEngine('あさ');
    expect(eng.inputKey('z')).toEqual({ accepted: false, completed: false });
    expect(eng.typedDisplay).toBe('');
    expect(eng.remainingGuide).toBe('asa');
    expect(typeWord(eng, 'asa')).toBe(true);
  });
});
