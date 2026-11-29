import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, Play, Plus, RefreshCw, Trophy } from 'lucide-react';
import type { GameMode, LeaderboardResponse } from '../../shared/types.ts';

interface LandingViewProps {
  initialRoomCode: string;
  isConnected: boolean;
  onCreateRoom: (name: string, mode: GameMode) => void;
  onJoinRoom: (code: string, name: string) => void;
  onQuickMatch: (name: string, mode: GameMode) => void;
}

const MODE_OPTIONS: Array<{ id: GameMode; label: string; shortLabel: string }> = [
  { id: 'ja', label: '日本語', shortLabel: '日本語' },
  { id: 'en', label: 'English', shortLabel: 'English' },
  { id: 'code', label: 'Code', shortLabel: 'Code' }
];

const ROTATE_ORDER: GameMode[] = ['ja', 'en', 'code'];
const ROTATE_INTERVAL_MS = 5000;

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
        ROTATE_ORDER.map(async (m) => {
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

  useEffect(() => {
    void fetchAllLeaderboards();
  }, [fetchAllLeaderboards]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setBoardMode((prev) => {
        const idx = ROTATE_ORDER.indexOf(prev);
        return ROTATE_ORDER[(idx + 1) % ROTATE_ORDER.length];
      });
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

  const activeIndex = ROTATE_ORDER.indexOf(boardMode);
  const activeBoard = boards[boardMode];
  const totalRecords = activeBoard?.totalRecords ?? 0;

  return (
    <main className="surface-enter mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-12">
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
        <section className="lg:col-span-6">
          <h1 className="text-[36px] font-medium leading-[1.1] tracking-[-0.02em] text-[var(--text-primary)] sm:text-[44px]">
            Keyrace
          </h1>
          <p className="mt-4 max-w-[460px] text-[15px] leading-[1.6] text-[var(--text-secondary)]">
            2〜8人で同時にタイピングの速度と正確さを競うリアルタイム対戦ゲームです。ロビーでボットを追加でき、後半は相手の進捗が隠れる中で競い合います。
          </p>

          <div className="mt-8 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5 shadow-[var(--card-shadow)] sm:p-6">
            <div>
              <label
                htmlFor="player-name"
                className="block text-[13px] font-medium text-[var(--text-secondary)]"
              >
                プレイヤー名
              </label>
              <input
                id="player-name"
                type="text"
                maxLength={16}
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={handleNameKeyDown}
                placeholder="未入力なら「プレイヤー1」などになります"
                autoFocus
                className="mt-2 h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-raised)] px-3 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            {inviteMode ? (
              <form onSubmit={handleJoinSubmit} className="mt-5">
                <div className="rounded-xl border border-[var(--accent-border)] bg-[var(--bg-page)] px-4 py-3">
                  <span className="text-[12px] text-[var(--text-muted)]">
                    招待されたルーム
                  </span>
                  <div className="font-mono-tabular mt-0.5 text-[20px] font-medium tracking-widest text-[var(--accent)]">
                    {roomCode}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!isConnected || roomCode.trim().length < 4}
                  className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-[14px] font-medium text-[var(--accent-ink)] shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] transition-colors duration-150 hover:bg-[var(--accent-hover)] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[var(--text-primary)]"
                >
                  <span>このルームに参加</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </button>

                <button
                  type="button"
                  onClick={() => setInviteMode(false)}
                  className="mt-4 block w-full text-center text-[13px] text-[var(--text-secondary)] transition-colors duration-150 hover:text-[var(--text-primary)]"
                >
                  別のルームを新しく作る
                </button>
              </form>
            ) : (
              <>
                <div className="mt-5">
                  <span className="block text-[13px] font-medium text-[var(--text-secondary)]">
                    出題モード
                  </span>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {MODE_OPTIONS.map((opt) => {
                      const selected = mode === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setMode(opt.id)}
                          className={`h-9 rounded-lg border px-2 text-[13px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[var(--accent)] ${
                            selected
                              ? 'border-[var(--accent)] bg-[var(--bg-raised)] text-[var(--text-primary)]'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    disabled={!isConnected}
                    onClick={() => onCreateRoom(persistName(name), mode)}
                    className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-[14px] font-medium text-[var(--accent-ink)] shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] transition-colors duration-150 hover:bg-[var(--accent-hover)] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[var(--text-primary)]"
                  >
                    <Plus className="h-4 w-4" strokeWidth={1.5} />
                    <span>ルームを作成</span>
                  </button>

                  <button
                    type="button"
                    disabled={!isConnected}
                    onClick={() => onQuickMatch(persistName(name), mode)}
                    className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-raised)] px-4 text-[14px] font-medium text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-hover)] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                  >
                    <Play className="h-4 w-4 text-[var(--text-secondary)]" strokeWidth={1.5} />
                    <span>クイックマッチ</span>
                  </button>
                </div>

                <form
                  onSubmit={handleJoinSubmit}
                  className="mt-5 border-t border-[var(--border-hairline)] pt-5"
                >
                  <label
                    htmlFor="room-code"
                    className="block text-[13px] font-medium text-[var(--text-secondary)]"
                  >
                    ルームコードで参加
                  </label>
                  <div className="mt-2 flex gap-2">
                    <input
                      id="room-code"
                      type="text"
                      maxLength={4}
                      value={roomCode}
                      onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                      placeholder="例: K7MX"
                      className="font-mono-tabular h-10 flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-raised)] px-3 text-[14px] tracking-widest text-[var(--text-primary)] uppercase placeholder:tracking-normal placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!isConnected || roomCode.trim().length < 4}
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-raised)] px-4 text-[14px] font-medium text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-hover)] disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                    >
                      <span>参加</span>
                      <ArrowRight className="h-4 w-4 text-[var(--text-secondary)]" strokeWidth={1.5} />
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </section>

        <section className="lg:col-span-6">
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5 shadow-[var(--card-shadow)] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
              <div className="flex items-center gap-2 text-[14px] font-medium text-[var(--text-primary)]">
                <Trophy className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.5} />
                <span>ランキング</span>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] p-0.5">
                  {MODE_OPTIONS.map((opt) => {
                    const active = boardMode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setBoardMode(opt.id)}
                        className={`rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors duration-150 ${
                          active
                            ? 'bg-[var(--bg-raised)] text-[var(--text-primary)]'
                            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {opt.shortLabel}
                      </button>
                    );
                  })}
                </div>

                <span className="font-mono-tabular text-[12px] text-[var(--text-muted)]">
                  {totalRecords}件
                </span>

                <button
                  type="button"
                  onClick={() => void fetchAllLeaderboards()}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-raised)] text-[var(--text-secondary)] transition-colors duration-150 hover:text-[var(--text-primary)]"
                  title="ランキングを更新"
                  aria-label="ランキングを更新"
                >
                  <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
              </div>
            </div>

            <div className="mt-3 overflow-hidden">
              {loadingBoard ? (
                <div className="flex min-h-[260px] items-center justify-center text-[13px] text-[var(--text-muted)]">
                  記録を読み込んでいます
                </div>
              ) : boardError ? (
                <div className="flex min-h-[260px] flex-col items-center justify-center gap-2 text-center text-[13px] text-[var(--text-muted)]">
                  <span>ランキングを取得できませんでした</span>
                  <button
                    type="button"
                    onClick={() => void fetchAllLeaderboards()}
                    className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-raised)] px-3 py-1.5 text-[12px] text-[var(--text-primary)]"
                  >
                    再試行
                  </button>
                </div>
              ) : (
                <div
                  className="flex w-[300%] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ transform: `translateX(-${(activeIndex * 100) / 3}%)` }}
                >
                  {ROTATE_ORDER.map((modeKey) => {
                    const entries = boards[modeKey]?.entries ?? [];
                    return (
                      <div key={modeKey} className="w-1/3 shrink-0">
                        {entries.length === 0 ? (
                          <div className="flex min-h-[260px] flex-col items-center justify-center px-4 text-center">
                            <p className="text-[14px] text-[var(--text-secondary)]">
                              このモードの記録はまだありません
                            </p>
                            <p className="mt-1.5 text-[12px] text-[var(--text-muted)]">
                              対戦を完走するとプレイヤー名・速度・正誤率がランキングに保存されます
                            </p>
                          </div>
                        ) : (
                          <table className="w-full border-collapse text-left">
                            <thead>
                              <tr className="border-b border-[var(--border-hairline)] text-[12px] text-[var(--text-muted)]">
                                <th className="py-2.5 pr-3 font-normal">順位</th>
                                <th className="py-2.5 pr-3 font-normal">プレイヤー</th>
                                <th className="py-2.5 pr-3 text-right font-normal">速度</th>
                                <th className="py-2.5 text-right font-normal">正誤率</th>
                              </tr>
                            </thead>
                            <tbody>
                              {entries.map((entry, idx) => {
                                const rank = idx + 1;
                                return (
                                  <tr
                                    key={entry.id}
                                    className="border-b border-[var(--border-hairline)] last:border-b-0"
                                  >
                                    <td className="font-mono-tabular py-2.5 pr-3 text-[13px] font-medium">
                                      <span
                                        className={
                                          rank === 1
                                            ? 'text-[var(--accent)]'
                                            : 'text-[var(--text-muted)]'
                                        }
                                      >
                                        #{rank}
                                      </span>
                                    </td>
                                    <td className="py-2.5 pr-3 text-[14px] text-[var(--text-primary)]">
                                      {entry.name}
                                    </td>
                                    <td className="font-mono-tabular py-2.5 pr-3 text-right text-[14px] text-[var(--text-primary)]">
                                      {entry.wpm}
                                      <span className="ml-1 text-[11px] text-[var(--text-muted)]">
                                        WPM
                                      </span>
                                    </td>
                                    <td className="font-mono-tabular py-2.5 text-right text-[13px] text-[var(--text-secondary)]">
                                      {entry.accuracy}%
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            <p className="mt-4 border-t border-[var(--border-hairline)] pt-3 text-[12px] text-[var(--text-muted)]">
              WPM（Words Per Minute）：1分間あたりの入力速度（5文字を1語として換算）
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
