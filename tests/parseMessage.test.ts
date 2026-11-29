import { describe, expect, it } from 'vitest';
import { parseClientMessage } from '../server/parseMessage.js';

describe('parseClientMessage', () => {
  it.each([
    'not json',
    'null',
    '{}',
    '{"type":"toString"}',
    '{"type":"create_room"}',
    '{"type":"create_room","name":"a","mode":"nope"}',
    '{"type":"join_room","name":"a"}',
    '{"type":"set_bot_count","count":1e999}',
    '{"type":"progress_update","progress":"100"}'
  ])('rejects input that would crash or corrupt the room: %s', (raw) => {
    expect(parseClientMessage(raw)).toBeNull();
  });

  it.each([
    { type: 'create_room', name: '', mode: 'ja' },
    { type: 'join_room', code: 'AB12', name: '' },
    { type: 'quick_match', name: 'a', mode: 'code' },
    { type: 'leave_room' },
    {
      type: 'progress_update',
      progress: 10,
      promptIndex: 0,
      wpm: 60,
      accuracy: 98,
      correctChars: 12,
      mistakes: 1
    }
  ])('accepts what the client sends: $type', (msg) => {
    expect(parseClientMessage(JSON.stringify(msg))).toEqual(msg);
  });
});
