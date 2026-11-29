const KANA_MAP: Record<string, string[]> = {
  あ: ['a'], い: ['i', 'yi'], う: ['u', 'wu', 'whu'], え: ['e'], お: ['o'],
  か: ['ka', 'ca'], き: ['ki'], く: ['ku', 'cu', 'qu'], け: ['ke'], こ: ['ko', 'co'],
  さ: ['sa'], し: ['shi', 'si', 'ci'], す: ['su'], せ: ['se', 'ce'], そ: ['so'],
  た: ['ta'], ち: ['chi', 'ti'], つ: ['tsu', 'tu'], て: ['te'], と: ['to'],
  な: ['na'], に: ['ni'], ぬ: ['nu'], ね: ['ne'], の: ['no'],
  は: ['ha'], ひ: ['hi'], ふ: ['fu', 'hu'], へ: ['he'], ほ: ['ho'],
  ま: ['ma'], み: ['mi'], む: ['mu'], め: ['me'], も: ['mo'],
  や: ['ya'], ゆ: ['yu'], よ: ['yo'],
  ら: ['ra'], り: ['ri'], る: ['ru'], れ: ['re'], ろ: ['ro'],
  わ: ['wa'], を: ['wo'], ん: ['nn', 'xn', "n'"],
  が: ['ga'], ぎ: ['gi'], ぐ: ['gu'], げ: ['ge'], ご: ['go'],
  ざ: ['za'], じ: ['ji', 'zi'], ず: ['zu'], ぜ: ['ze'], ぞ: ['zo'],
  だ: ['da'], ぢ: ['di'], づ: ['du'], で: ['de'], ど: ['do'],
  ば: ['ba'], び: ['bi'], ぶ: ['bu'], べ: ['be'], ぼ: ['bo'],
  ぱ: ['pa'], ぴ: ['pi'], ぷ: ['pu'], ぺ: ['pe'], ぽ: ['po'],
  ぁ: ['la', 'xa'], ぃ: ['li', 'xi'], ぅ: ['lu', 'xu'], ぇ: ['le', 'xe'], ぉ: ['lo', 'xo'],
  ゃ: ['lya', 'xya'], ゅ: ['lyu', 'xyu'], ょ: ['lyo', 'xyo'],
  っ: ['ltu', 'xtu', 'ltsu', 'xtsu'],
  きゃ: ['kya'], きゅ: ['kyu'], きょ: ['kyo'],
  しゃ: ['sha', 'sya'], しゅ: ['shu', 'syu'], しょ: ['sho', 'syo'],
  ちゃ: ['cha', 'tya', 'cya'], ちゅ: ['chu', 'tyu', 'cyu'], ちょ: ['cho', 'tyo', 'cyo'],
  にゃ: ['nya'], にゅ: ['nyu'], にょ: ['nyo'],
  ひゃ: ['hya'], ひゅ: ['hyu'], ひょ: ['hyo'],
  みゃ: ['mya'], みゅ: ['myu'], みょ: ['myo'],
  りゃ: ['rya'], りゅ: ['ryu'], りょ: ['ryo'],
  ぎゃ: ['gya'], ぎゅ: ['gyu'], ぎょ: ['gyo'],
  じゃ: ['ja', 'zya', 'jya'], じゅ: ['ju', 'zyu', 'jyu'], じょ: ['jo', 'zyo', 'jyo'],
  びゃ: ['bya'], びゅ: ['byu'], びょ: ['byo'],
  ぴゃ: ['pya'], ぴゅ: ['pyu'], ぴょ: ['pyo'],
  ふぁ: ['fa', 'fwa'], ふぃ: ['fi', 'fwi'], ふぇ: ['fe', 'fwe'], ふぉ: ['fo', 'fwo'],
  てぃ: ['thi'], でぃ: ['dhi'],
  しぇ: ['she', 'sye'], ちぇ: ['che', 'tye'], じぇ: ['je', 'zye'],
  うぃ: ['wi'], うぇ: ['we'], うぉ: ['who'],
  ー: ['-'],
  '、': [','],
  '。': ['.'],
  ' ': [' ']
};

const VOWELS_OR_YN = new Set(['a', 'i', 'u', 'e', 'o', 'y', 'n']);
const VOWELS = new Set(['a', 'i', 'u', 'e', 'o']);

export interface KanaToken {
  kana: string;
  patterns: string[];
  allowSingleN: boolean;
}

export function tokenizeKana(kana: string): KanaToken[] {
  const rawChars: Array<{ kana: string; patterns: string[] }> = [];
  let i = 0;
  while (i < kana.length) {
    const two = kana.slice(i, i + 2);
    if (two.length === 2 && KANA_MAP[two]) {
      rawChars.push({ kana: two, patterns: KANA_MAP[two] });
      i += 2;
      continue;
    }
    const one = kana[i];
    if (KANA_MAP[one]) {
      rawChars.push({ kana: one, patterns: KANA_MAP[one] });
    } else {
      rawChars.push({ kana: one, patterns: [one] });
    }
    i += 1;
  }

  const tokens: KanaToken[] = [];
  for (let idx = 0; idx < rawChars.length; idx++) {
    const cur = rawChars[idx];
    const next = rawChars[idx + 1];

    // Merge sokuon (っ) with the following kana token when next starts with a doubleable consonant.
    if (cur.kana === 'っ' && next && next.kana !== 'っ' && next.kana !== 'ん') {
      const mergedPatterns: string[] = [];
      for (const np of next.patterns) {
        const first = np[0];
        if (first && !VOWELS.has(first) && first !== 'n') {
          mergedPatterns.push(first + np);
        }
      }
      for (const sp of cur.patterns) {
        for (const np of next.patterns) {
          mergedPatterns.push(sp + np);
        }
      }
      tokens.push({
        kana: 'っ' + next.kana,
        patterns: mergedPatterns,
        allowSingleN: false
      });
      idx += 1;
      continue;
    }

    let allowSingleN = false;
    if (cur.kana === 'ん' && next) {
      const nextStartsWithRestricted = next.patterns.some((p) => VOWELS_OR_YN.has(p[0]));
      if (!nextStartsWithRestricted) {
        allowSingleN = true;
      }
    }

    tokens.push({
      kana: cur.kana,
      patterns: cur.patterns,
      allowSingleN
    });
  }

  return tokens;
}

export interface KeyResult {
  accepted: boolean;
  completed: boolean;
}

export class RomajiEngine {
  private tokens: KanaToken[];
  private tokenIndex = 0;
  private buffer = '';
  private committedRomaji = '';

  constructor(kana: string) {
    this.tokens = tokenizeKana(kana);
  }

  get isFinished(): boolean {
    return this.tokenIndex >= this.tokens.length;
  }

  get typedDisplay(): string {
    return this.committedRomaji + this.buffer;
  }

  get remainingGuide(): string {
    if (this.isFinished) return '';
    const current = this.tokens[this.tokenIndex];
    let currentRem = '';

    if (this.buffer === 'n' && current.allowSingleN) {
      currentRem = '';
    } else {
      const matched = current.patterns.find((p) => p.startsWith(this.buffer));
      if (matched) {
        currentRem = matched.slice(this.buffer.length);
      } else {
        currentRem = current.patterns[0] ?? '';
      }
    }

    const tail = this.tokens
      .slice(this.tokenIndex + 1)
      .map((t) => (t.allowSingleN ? 'n' : t.patterns[0] ?? ''))
      .join('');

    return currentRem + tail;
  }

  get nextExpectedKey(): string | null {
    const rem = this.remainingGuide;
    return rem.length > 0 ? rem[0] : null;
  }

  get progressRatio(): number {
    if (this.tokens.length === 0) return 1;
    const typedLen = this.typedDisplay.length;
    const totalLen = typedLen + this.remainingGuide.length;
    if (totalLen === 0) return 1;
    return Math.min(1, typedLen / totalLen);
  }

  inputKey(char: string): KeyResult {
    if (this.isFinished) {
      return { accepted: false, completed: true };
    }
    const key = char.toLowerCase();
    if (key.length !== 1) {
      return { accepted: false, completed: false };
    }

    const current = this.tokens[this.tokenIndex];

    // Single 'n' followed by a valid consonant of the next kana auto-commits 'ん'.
    if (
      current.kana === 'ん' &&
      this.buffer === 'n' &&
      current.allowSingleN &&
      key !== 'n' &&
      !VOWELS_OR_YN.has(key)
    ) {
      const next = this.tokens[this.tokenIndex + 1];
      if (next && next.patterns.some((p) => p.startsWith(key))) {
        this.committedRomaji += 'n';
        this.tokenIndex += 1;
        this.buffer = '';
        return this.inputKey(key);
      }
    }

    const candidate = this.buffer + key;
    if (current.patterns.includes(candidate)) {
      this.committedRomaji += candidate;
      this.tokenIndex += 1;
      this.buffer = '';
      return { accepted: true, completed: this.isFinished };
    }

    if (current.patterns.some((p) => p.startsWith(candidate))) {
      this.buffer = candidate;
      return { accepted: true, completed: false };
    }

    return { accepted: false, completed: false };
  }
}
