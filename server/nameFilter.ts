// Matched anywhere in the name. Only words that rarely appear inside innocent names.
const BLOCKED_PARTS = [
  'ちんこ',
  'ちんぽ',
  'まんこ',
  'うんこ',
  'せっくす',
  'おっぱい',
  'ふぇら',
  'れいぷ',
  'きちがい',
  'がいじ',
  '死ね',
  '殺す',
  'ころすぞ',
  '強姦',
  '中出し',
  '池沼',
  '運営',
  '管理者',
  'fuck',
  'cunt',
  'nigger',
  'nigga',
  'faggot',
  'bitch',
  'asshole',
  'porn',
  'penis',
  'vagina',
  'hitler'
];

// Matched only as the whole name: "ashita" and "grape" are fine.
const BLOCKED_NAMES = new Set([
  'しね',
  'くたばれ',
  '公式',
  'shit',
  'sex',
  'ass',
  'dick',
  'rape',
  'nazi',
  'admin',
  'official'
]);

const LINK = /https?:|www\.|\.(com|net|org|jp|io|gg|me)\b/i;
const LEET: Record<string, string> = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's' };

function fold(text: string): string {
  return text
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[^\p{L}\p{N}]|ー/gu, '');
}

export function isBlockedName(name: string): boolean {
  const lower = name.normalize('NFKC').toLowerCase();
  if (LINK.test(lower)) return true;
  const leet = lower.replace(/[$]/g, 's').replace(/@/g, 'a').replace(/[01345]/g, (c) => LEET[c]);
  return [fold(lower), fold(leet)].some(
    (v) => BLOCKED_NAMES.has(v) || BLOCKED_PARTS.some((part) => v.includes(part))
  );
}
