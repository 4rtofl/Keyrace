import { useState } from 'react';
import { Crown, RotateCcw } from 'lucide-react';
import type { RoomSnapshot } from '../../shared/types.ts';
import { Avatar, RANK_COLORS, WpmHelp, tint } from './ui.tsx';

interface ResultViewProps {
  room: RoomSnapshot;
  playerId: string;
  onRematch: () => void;
}

function Confetti() {
  const [pieces] = useState(() =>
    Array.from({ length: 70 }, (_, i) => ({
      left: `${Math.random() * 100}%`,
      backgroundColor: `var(--p${i % 8})`,
      animationDelay: `${Math.random() * 0.9}s`,
      '--drift': `${(Math.random() - 0.5) * 240}px`
    }))
  );

  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
      {pieces.map((style, i) => (
        <span key={i} className="confetti" style={style} />
      ))}
    </div>
  );
}

export function ResultView({ room, playerId, onRematch }: ResultViewProps) {
  const me = room.players.find((p) => p.id === playerId);
  const isHost = Boolean(me?.isHost);

  const rankedPlayers = [...room.players].sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99));
  const winner = rankedPlayers[0];

  const formatElapsed = (finishedAt: number | null) => {
    if (!finishedAt || !room.startedAt) return '未完走';
    return `${((finishedAt - room.startedAt) / 1000).toFixed(2)}s`;
  };

  return (
    <main className="mx-auto max-w-[900px] px-4 pb-12 sm:px-6">
      <Confetti />

      {winner && (
        <div className="countdown-pop pointer-events-none flex flex-col items-center pb-8 text-center">
          <Crown
            className="h-16 w-16 text-[var(--line)]"
            fill="var(--yellow)"
            strokeWidth={1.75}
          />
          <h1 className="font-display max-w-full -rotate-2 break-words text-[44px] leading-tight text-white [text-shadow:0_6px_0_var(--line)] sm:text-[64px]">
            {winner.id === playerId ? 'あなたの勝ち！' : `${winner.name}の勝ち！`}
          </h1>
        </div>
      )}

      <div className="flex justify-end pb-3 text-white">
        <WpmHelp />
      </div>

      <ol className="space-y-4">
        {rankedPlayers.map((p, idx) => (
          <li
            key={p.id}
            className="pop-in flex min-h-[76px] overflow-hidden rounded-[22px] border-[3px] border-[var(--line)] bg-[var(--panel)] text-[var(--text)] shadow-[0_6px_0_var(--line)]"
            // last place appears first, the winner last
            style={{ animationDelay: `${(rankedPlayers.length - 1 - idx) * 140}ms` }}
          >
            <span
              className="font-display flex w-16 shrink-0 items-center justify-center border-r-[3px] border-[var(--line)] text-[32px] text-[var(--ink)] sm:w-24 sm:text-[40px]"
              style={{ backgroundColor: RANK_COLORS[idx] }}
              aria-label={`${p.rank ?? '-'}位`}
            >
              {p.rank ?? '-'}
            </span>

            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1 px-3 py-2 sm:px-5">
              <Avatar player={p} size={46} />
              <span className="font-pop flex min-w-[96px] flex-1 items-center gap-2 text-[18px]">
                <span className="truncate">{p.name}</span>
                {p.id === playerId && (
                  <span className="font-display shrink-0 rounded-full bg-[var(--yellow)] px-2 text-[11px] text-[var(--ink)]">
                    YOU
                  </span>
                )}
              </span>

              <div className="ml-auto flex items-center gap-4 sm:gap-6">
                <span className="font-pop text-right text-[12px] leading-snug text-[var(--text-dim)]">
                  <span className="block">{p.accuracy}%</span>
                  <span className="block">ミス {p.mistakes}</span>
                </span>
                <span className="font-pop hidden w-[68px] text-right text-[13px] text-[var(--text-dim)] sm:block">
                  {formatElapsed(p.finishedAt)}
                </span>
                <span className="font-display w-[124px] text-right text-[34px] leading-none whitespace-nowrap">
                  {p.wpm}
                  <span className="ml-1 text-[11px] text-[var(--text-dim)]">WPM</span>
                </span>
              </div>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-9 flex justify-center">
        <button
          type="button"
          disabled={!isHost}
          onClick={onRematch}
          className="btn w-full max-w-[360px] !min-h-[72px] text-[24px]"
          style={tint('var(--yellow)')}
        >
          {isHost ? (
            <>
              <RotateCcw className="h-6 w-6" strokeWidth={3} />
              もう一回！
            </>
          ) : (
            'ホスト待ち…'
          )}
        </button>
      </div>
    </main>
  );
}
