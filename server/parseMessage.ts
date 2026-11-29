import type { ClientMessage } from '../src/shared/types.js';

type Fields = Record<string, unknown>;

const isText = (v: unknown) => typeof v === 'string';
const isNumber = (v: unknown) => Number.isFinite(v);
const isMode = (v: unknown) => v === 'ja' || v === 'en' || v === 'code';
const noFields = () => true;

const VALIDATORS: Record<ClientMessage['type'], (m: Fields) => boolean> = {
  create_room: (m) =>
    isText(m.name) && isMode(m.mode) && (m.maxPlayers === undefined || isNumber(m.maxPlayers)),
  join_room: (m) => isText(m.code) && isText(m.name),
  quick_match: (m) => isText(m.name) && isMode(m.mode),
  toggle_ready: noFields,
  set_mode: (m) => isMode(m.mode),
  set_max_players: (m) => isNumber(m.maxPlayers),
  set_bot_count: (m) => isNumber(m.count),
  add_bot: noFields,
  remove_bot: (m) => isText(m.playerId),
  start_race: noFields,
  progress_update: (m) =>
    [m.progress, m.promptIndex, m.wpm, m.accuracy, m.correctChars, m.mistakes].every(isNumber),
  rematch: noFields,
  leave_room: noFields
};

/** The only place client input is checked; everything past this is typed. */
export function parseClientMessage(raw: string): ClientMessage | null {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof value !== 'object' || value === null) return null;
  const fields = value as Fields;
  const type = String(fields.type);
  if (!Object.hasOwn(VALIDATORS, type)) return null;
  return VALIDATORS[type as ClientMessage['type']](fields) ? (value as ClientMessage) : null;
}
