import { RotateCcw, Trophy } from 'lucide-react';
import type { RoomSnapshot } from '../../shared/types.ts';

interface ResultViewProps {
  room: RoomSnapshot;
  playerId: string;
  onRematch: () => void;
}

export function ResultView({
  room,
  playerId,
  onRematch
}: ResultViewProps) {
  const me = room.players.find((p) => p.id === playerId);
  const isHost = Boolean(me?.isHost);

  const rankedPlayers = [...room.players].sort(
    (a, b) => (a.rank ?? 99) - (b.rank ?? 99)
  );

  const formatElapsed = (finishedAt: number | null) => {
    if (!finishedAt || !room.startedAt) return '未完走';
    return `${((finishedAt - room.startedAt) / 1000).toFixed(2)}s`;
  };

  return (
    <main className="surface-enter mx-auto max-w-[900px] px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[13px] text-[var(--text-muted)]">対戦結果</p>
          <h1 className="mt-1 flex items-center gap-2.5 text-[28px] font-medium tracking-tight text-[var(--text-primary)]">
            <Trophy className="h-6 w-6 text-[var(--accent)]" strokeWidth={1.5} />
            <span>
              {rankedPlayers[0] ? `${rankedPlayers[0].name} が1位` : '対戦終了'}
            </span>
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {isHost ? (
            <button
              type="button"
              onClick={onRematch}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--accent)] px-5 text-[14px] font-medium text-[var(--accent-ink)] shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] transition-colors duration-150 hover:bg-[var(--accent-hover)] focus-visible:outline-2 focus-visible:outline-[var(--text-primary)]"
            >
              <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
              <span>ロビーに戻る</span>
            </button>
          ) : (
            <span className="text-[13px] text-[var(--text-muted)]">
              ホストの再戦操作を待っています
            </span>
          )}
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] shadow-[var(--card-shadow)]">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--border-hairline)] text-[12px] text-[var(--text-muted)]">
              <th className="px-5 py-3.5 font-normal">順位</th>
              <th className="px-5 py-3.5 font-normal">プレイヤー</th>
              <th className="px-5 py-3.5 text-right font-normal">速度</th>
              <th className="px-5 py-3.5 text-right font-normal">正確率</th>
              <th className="hidden px-5 py-3.5 text-right font-normal sm:table-cell">
                ミス
              </th>
              <th className="px-5 py-3.5 text-right font-normal">タイム</th>
            </tr>
          </thead>
          <tbody>
            {rankedPlayers.map((p) => {
              const isSelf = p.id === playerId;
              const isFirst = p.rank === 1;
              return (
                <tr
                  key={p.id}
                  className={`border-b border-[var(--border-hairline)] last:border-b-0 ${
                    isSelf ? 'bg-[var(--bg-raised)]' : ''
                  }`}
                >
                  <td className="font-mono-tabular px-5 py-4 text-[15px] font-medium">
                    <span
                      className={
                        isFirst ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)]'
                      }
                    >
                      #{p.rank ?? '-'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-[15px]">
                    <div className="flex items-center gap-2">
                      <span
                        className={
                          isSelf
                            ? 'font-medium text-[var(--text-primary)]'
                            : 'text-[var(--text-primary)]'
                        }
                      >
                        {p.name}
                      </span>
                      {isSelf && (
                        <span className="text-[12px] text-[var(--accent)]">あなた</span>
                      )}
                      {p.isBot && (
                        <span className="keycap text-[11px] text-[var(--text-secondary)]">
                          Bot
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="font-mono-tabular px-5 py-4 text-right text-[15px] text-[var(--text-primary)]">
                    {p.wpm}{' '}
                    <span className="text-[12px] text-[var(--text-muted)]">WPM</span>
                  </td>
                  <td className="font-mono-tabular px-5 py-4 text-right text-[15px] text-[var(--text-primary)]">
                    {p.accuracy}%
                  </td>
                  <td className="font-mono-tabular hidden px-5 py-4 text-right text-[15px] text-[var(--text-secondary)] sm:table-cell">
                    {p.mistakes}
                  </td>
                  <td className="font-mono-tabular px-5 py-4 text-right text-[14px] text-[var(--text-secondary)]">
                    {formatElapsed(p.finishedAt)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </main>
  );
}
