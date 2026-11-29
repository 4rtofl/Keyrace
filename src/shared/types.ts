export type GameMode = 'ja' | 'en' | 'code';

export type RoomPhase = 'lobby' | 'countdown' | 'racing' | 'finished';

export type PromptDifficulty = 'easy' | 'medium' | 'hard';

export interface PromptItem {
  id: string;
  display: string;
  ruby?: string;
  kana?: string;
  target: string;
  difficulty: PromptDifficulty;
}

export interface AdaptivePromptPools {
  easy: PromptItem[];
  medium: PromptItem[];
  hard: PromptItem[];
}

export interface PlayerState {
  id: string;
  name: string;
  seat: number;
  isHost: boolean;
  isBot: boolean;
  botWpm?: number;
  botAccuracy?: number;
  ready: boolean;
  connected: boolean;
  progress: number;
  promptIndex: number;
  wpm: number;
  accuracy: number;
  correctChars: number;
  mistakes: number;
  finishedAt: number | null;
  rank: number | null;
}

export interface RoomSnapshot {
  code: string;
  phase: RoomPhase;
  mode: GameMode;
  prompts: PromptItem[];
  secondHalfPools: AdaptivePromptPools;
  totalPrompts: number;
  players: PlayerState[];
  countdownSeconds: number | null;
  startedAt: number | null;
  maxPlayers: number;
}

export interface PlayRecord {
  id: string;
  name: string;
  mode: GameMode;
  wpm: number;
  accuracy: number;
  mistakes: number;
  recordedAt: number;
}

export interface LeaderboardResponse {
  mode: GameMode;
  entries: PlayRecord[];
  totalRecords: number;
}

export type ClientMessage =
  | { type: 'create_room'; name: string; mode: GameMode; maxPlayers?: number }
  | { type: 'join_room'; code: string; name: string }
  | { type: 'quick_match'; name: string; mode: GameMode }
  | { type: 'toggle_ready' }
  | { type: 'set_mode'; mode: GameMode }
  | { type: 'set_max_players'; maxPlayers: number }
  | { type: 'set_bot_count'; count: number }
  | { type: 'add_bot' }
  | { type: 'remove_bot'; playerId: string }
  | { type: 'start_race' }
  | {
      type: 'progress_update';
      progress: number;
      promptIndex: number;
      wpm: number;
      accuracy: number;
      correctChars: number;
      mistakes: number;
    }
  | { type: 'rematch' }
  | { type: 'leave_room' };

export type ServerMessage =
  | { type: 'welcome'; playerId: string }
  | { type: 'room_state'; room: RoomSnapshot }
  | { type: 'countdown_tick'; seconds: number; room: RoomSnapshot }
  | { type: 'race_started'; room: RoomSnapshot }
  | { type: 'race_finished'; room: RoomSnapshot }
  | { type: 'error'; code: string; message: string };
