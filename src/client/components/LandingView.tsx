import { useCallback, useEffect, useState } from 'react';
import { RotateCw, Zap } from 'lucide-react';
import type { GameMode, LeaderboardResponse } from '../../shared/types.ts';
import {
  About,
  Logo,
  MODE_IDS,
  ModePicker,
  RANK_COLORS,
  WpmHelp,
  modeColor,
  modeLabel,
  tint
} from './ui.tsx';

interface LandingViewProps {
  initialRoomCode: string;
  isConnected: boolean;
  onCreateRoom: (name: string, mode: GameMode) => void;
  onJoinRoom: (code: string, name: string) => void;
  onQuickMatch: (name: string, mode: GameMode) => void;
}

const ROTATE_INTERVAL_MS = 10_000;

export function LandingView({
  initialRoomCode,
  isConnected,
  onCreateRoom,
  onJoinRoom,
  onQuickMatch
}: LandingViewProps) {
  const [name, setName] = useState(() => localStorage.getItem('keyrace_name') ?? '');
  const [mode, setMode] = useState<GameMode>('ja');
  const [roomCode, setRoomCode] = useState(initialRoomCode);
  const [inviteMode, setInviteMode] = useState(() => initialRoomCode.length === 4);

  const [boardMode, setBoardMode] = useState<GameMode>('ja');
  const [boards, setBoards] = useState<Record<GameMode, LeaderboardResponse | null>>({
    ja: null,
    en: null,
    code: null
  });
  const [loadingBoard, setLoadingBoard] = useState(true);
  const [boardError, setBoardError] = useState(false);

  useEffect(() => {
    if (initialRoomCode) {
      setRoomCode(initialRoomCode);
      if (initialRoomCode.length === 4) {
        setInviteMode(true);
      }
    }
  }, [initialRoomCode]);

  const fetchAllLeaderboards = useCallback(async () => {
    setBoardError(false);
    try {
      const results = await Promise.all(
        MODE_IDS.map(async (m) => {
          const res = await fetch(`/api/leaderboard?mode=${m}&limit=10`);
          if (!res.ok) throw new Error('Failed to load');
          return (await res.json()) as LeaderboardResponse;
        })
      );
      setBoards({
        ja: results[0],
        en: results[1],
        code: results[2]
      });
    } catch {
      setBoardError(true);
    } finally {
      setLoadingBoard(false);
    }
  }, []);

  // `isConnected` is a dependency so the board reloads after a reconnect.
  useEffect(() => {
    void fetchAllLeaderboards();
  }, [fetchAllLeaderboards, isConnected]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setBoardMode((prev) => MODE_IDS[(MODE_IDS.indexOf(prev) + 1) % MODE_IDS.length]);
    }, ROTATE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [boardMode]);

  const persistName = (raw: string) => {
    const trimmed = raw.trim();
    if (trimmed) {
      localStorage.setItem('keyrace_name', trimmed);
    } else {
      localStorage.removeItem('keyrace_name');
    }
    return trimmed;
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomCode.trim()) return;
    onJoinRoom(roomCode.trim(), persistName(name));
  };

  const handleNameKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter' || !isConnected) return;
    e.preventDefault();
    if (inviteMode && roomCode.trim().length >= 4) {
      onJoinRoom(roomCode.trim(), persistName(name));
    } else {
      onCreateRoom(persistName(name), mode);
    }
  };

  const entries = boards[boardMode]?.entries ?? [];
  const rows = Array.from({ length: Math.max(8, entries.length) }, (_, i) => entries[i]);

  return (
    <main className="mx-auto max-w-[1120px] px-4 pb-12 sm:px-6">
      <h1 className="flex justify-center pb-9">
        <span className="sm:hidden">
          <Logo size={40} wave />
        </span>
        <span className="hidden sm:inline">
          <Logo size={88} wave />
        </span>
      </h1>

      {/* Phones show no keyboard here, so say it before they join a room. */}
      <p className="font-pop mx-auto -mt-4 mb-6 hidden w-fit rounded-full border-[3px] border-[var(--line)] bg-[var(--yellow)] px-4 py-1.5 text-[13px] text-[var(--ink)] pointer-coarse:block">
        キーボードのあるPCで遊んでね
      </p>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <section className="panel pop-in space-y-6 p-5 sm:p-7">
          <input
            id="player-name"
            type="text"
            maxLength={16}
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={handleNameKeyDown}
            placeholder="ニックネーム"
            aria-label="ニックネーム"
            autoFocus
            className="field w-full text-center"
          />

          {inviteMode ? (
            <form onSubmit={handleJoinSubmit} className="space-y-6">
              <div className="flex justify-center gap-2" aria-label={`招待されたルーム ${roomCode}`}>
                {Array.from(roomCode).map((ch, i) => (
                  <span
                    key={i}
                    className="keycap !h-20 !w-16 text-[36px]"
                    style={tint(`var(--p${i})`)}
                  >
                    {ch}
                  </span>
                ))}
              </div>

              <button
                type="submit"
                disabled={!isConnected || roomCode.trim().length < 4}
                className="btn w-full !min-h-[72px] text-[24px]"
                style={tint('var(--yellow)')}
              >
                参加する
              </button>

              <button
                type="button"
                onClick={() => setInviteMode(false)}
                className="font-pop block w-full cursor-pointer text-center text-[14px] text-[var(--text-dim)] underline underline-offset-4"
              >
                新しいルームを作る
              </button>
            </form>
          ) : (
            <>
              <ModePicker value={mode} onChange={setMode} />

              <div className="space-y-4">
                <button
                  type="button"
                  disabled={!isConnected}
                  onClick={() => onCreateRoom(persistName(name), mode)}
                  className="btn w-full !min-h-[72px] text-[24px]"
                  style={tint('var(--yellow)')}
                >
                  ルームを作る
                </button>

                <button
                  type="button"
                  disabled={!isConnected}
                  onClick={() => onQuickMatch(persistName(name), mode)}
                  className="btn w-full !min-h-14 text-[18px]"
                >
                  <Zap className="h-5 w-5" fill="currentColor" strokeWidth={0} />
                  クイックマッチ
                </button>
              </div>

              <form
                onSubmit={handleJoinSubmit}
                className="flex gap-3 border-t-[3px] border-dashed border-[var(--text-dim)]/40 pt-6"
              >
                <input
                  id="room-code"
                  type="text"
                  maxLength={4}
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  placeholder="コード"
                  aria-label="ルームコード"
                  className="field flex-1 text-center uppercase tracking-[0.3em] placeholder:tracking-normal"
                />
                <button
                  type="submit"
                  disabled={!isConnected || roomCode.trim().length < 4}
                  className="btn !min-h-14"
                  style={tint('var(--cyan)')}
                >
                  参加
                </button>
              </form>
            </>
          )}
        </section>

        <section className="panel pop-in p-4 sm:p-5" style={{ animationDelay: '90ms' }}>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
            <div className="flex items-center gap-3">
              <h2 className="font-display text-[24px]">ランキング</h2>
              <WpmHelp />
            </div>
            <div className="flex gap-2">
              {MODE_IDS.map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={boardMode === m}
                  onClick={() => {
                    setBoardMode(m);
                    void fetchAllLeaderboards();
                  }}
                  style={tint(boardMode === m ? modeColor(m) : 'var(--well)')}
                  className={`font-pop cursor-pointer rounded-full border-[3px] border-[var(--line)] bg-[var(--c)] px-3 py-1 text-[12px] ${
                    boardMode === m ? 'text-[var(--ink)]' : 'text-[var(--text-dim)]'
                  }`}
                >
                  {modeLabel(m)}
                </button>
              ))}
            </div>
          </div>

          {boardError ? (
            <div className="flex min-h-[420px] items-center justify-center">
              <button type="button" onClick={() => void fetchAllLeaderboards()} className="btn">
                <RotateCw className="h-5 w-5" strokeWidth={2.5} />
                再読み込み
              </button>
            </div>
          ) : (
            <ol
              aria-busy={loadingBoard}
              className="overflow-hidden rounded-2xl border-[3px] border-[var(--line)] bg-[var(--line)]"
            >
              {rows.map((entry, idx) => (
                <li key={entry?.id ?? idx} className="mb-[3px] flex h-[50px] last:mb-0">
                  <span
                    className="font-display flex w-16 shrink-0 items-center justify-center border-r-[3px] border-[var(--line)] text-[22px] text-[var(--ink)]"
                    style={{ backgroundColor: RANK_COLORS[idx] }}
                  >
                    {idx + 1}
                  </span>
                  {/* The rank stays put while the rest of the row slides in on each mode change. */}
                  <div
                    key={boardMode}
                    className="row-in flex min-w-0 flex-1 items-center gap-3 bg-[var(--well)] px-4"
                    style={{ animationDelay: `${idx * 45}ms` }}
                  >
                    {entry && (
                      <>
                        <span className="font-pop min-w-0 flex-1 truncate text-[16px]">
                          {entry.name}
                        </span>
                        <span className="font-pop text-[13px] text-[var(--text-dim)]">
                          {entry.accuracy}%
                        </span>
                        <span className="font-display w-[104px] text-right text-[22px]">
                          {entry.wpm}
                          <span className="font-pop ml-1 text-[11px] text-[var(--text-dim)]">WPM</span>
                        </span>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <footer className="mt-10 text-center">
        <About />
      </footer>
    </main>
  );
}
