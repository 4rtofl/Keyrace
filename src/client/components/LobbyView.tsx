import { useState } from 'react';
import { Check, Crown, Link2, Plus, X } from 'lucide-react';
import type { GameMode, RoomSnapshot } from '../../shared/types.ts';
import { Avatar, ModePicker, seatColor, tint } from './ui.tsx';

interface LobbyViewProps {
  room: RoomSnapshot;
  playerId: string;
  onToggleReady: () => void;
  onSetMode: (mode: GameMode) => void;
  onAddBot: () => void;
  onRemoveBot: (botId: string) => void;
  onStartRace: () => void;
}

const SLOT = 'relative flex h-44 flex-col items-center justify-center gap-2 rounded-[24px] px-3';

export function LobbyView({
  room,
  playerId,
  onToggleReady,
  onSetMode,
  onAddBot,
  onRemoveBot,
  onStartRace
}: LobbyViewProps) {
  const [copied, setCopied] = useState(false);

  const me = room.players.find((p) => p.id === playerId);
  const isHost = Boolean(me?.isHost);
  const unreadyGuests = room.players.filter((p) => !p.isBot && !p.isHost && !p.ready);
  const canStart = isHost && unreadyGuests.length === 0 && room.players.length >= 1;

  const sortedPlayers = [...room.players].sort((a, b) => a.seat - b.seat);
  const emptySlots = Math.max(0, room.maxPlayers - room.players.length);

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/?room=${room.code}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore if clipboard blocked
    }
  };

  return (
    <main className="mx-auto max-w-[1000px] px-4 pb-12 sm:px-6">
      <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-5">
        <h1 className="flex gap-2" aria-label={`ルーム ${room.code}`}>
          {Array.from(room.code).map((ch, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="keycap key-drop !h-20 !w-16 text-[38px] sm:!h-24 sm:!w-20 sm:text-[48px]"
              style={{ animationDelay: `${i * 70}ms` }}
            >
              {ch}
            </span>
          ))}
        </h1>

        <button
          type="button"
          onClick={handleCopyInvite}
          className="btn !min-h-14 text-[18px]"
          style={tint(copied ? 'var(--green)' : 'var(--cyan)')}
        >
          {copied ? (
            <Check className="h-5 w-5" strokeWidth={3} />
          ) : (
            <Link2 className="h-5 w-5" strokeWidth={2.5} />
          )}
          {copied ? 'コピーした！' : '招待リンク'}
        </button>
      </div>

      <ul className="mt-9 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">
        {sortedPlayers.map((player) => (
          <li
            key={player.id}
            className={`${SLOT} pop-in border-[3px] border-[var(--line)] text-[var(--ink)] shadow-[0_7px_0_var(--line)]`}
            style={{ backgroundColor: seatColor(player.seat) }}
          >
            {player.isHost && (
              <Crown
                className="absolute -top-4 left-3 h-9 w-9 -rotate-12 text-[var(--line)]"
                fill="var(--yellow)"
                strokeWidth={2}
                aria-label="ホスト"
              />
            )}
            {player.id === playerId && (
              <span className="font-display absolute -top-3 right-3 rotate-6 rounded-full border-[3px] border-[var(--line)] bg-white px-2.5 text-[12px]">
                YOU
              </span>
            )}
            {player.isBot && isHost && (
              <button
                type="button"
                onClick={() => onRemoveBot(player.id)}
                className="absolute -top-3 right-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-[3px] border-[var(--line)] bg-white hover:bg-[var(--red)]"
                title="ボットを外す"
                aria-label={`${player.name}を外す`}
              >
                <X className="h-4 w-4" strokeWidth={3.5} />
              </button>
            )}

            <Avatar player={player} size={64} color="#fff" />
            <span className="font-pop w-full truncate text-center text-[16px]">{player.name}</span>

            {player.isBot ? (
              <span className="font-display text-[14px]">{player.botWpm ?? 60} WPM</span>
            ) : player.ready ? (
              <span className="font-display flex -rotate-3 items-center gap-1 rounded-full border-[3px] border-[var(--line)] bg-white px-3 text-[14px]">
                <Check className="h-4 w-4" strokeWidth={4} />
                OK
              </span>
            ) : (
              <span className="font-display px-3 text-[14px] opacity-60" aria-label="準備中">
                ・・・
              </span>
            )}
          </li>
        ))}

        {Array.from({ length: emptySlots }, (_, i) => (
          <li key={`empty-${i}`}>
            {isHost ? (
              <button
                type="button"
                onClick={onAddBot}
                className={`${SLOT} w-full cursor-pointer border-[3px] border-dashed border-white/45 bg-[var(--line)]/25 text-white/70 transition-colors duration-150 hover:border-white hover:bg-[var(--line)]/45 hover:text-white`}
              >
                <Plus className="h-10 w-10" strokeWidth={3} />
                <span className="font-display text-[14px]">BOT</span>
              </button>
            ) : (
              <div
                className={`${SLOT} border-[3px] border-dashed border-white/35 bg-[var(--line)]/25 text-white/50`}
              >
                <span className="font-display text-[44px]">?</span>
              </div>
            )}
          </li>
        ))}
      </ul>

      <div className="panel mt-10 grid grid-cols-1 items-center gap-6 p-5 sm:p-6 md:grid-cols-2">
        <ModePicker value={room.mode} onChange={onSetMode} readOnly={!isHost} />

        {isHost ? (
          <button
            type="button"
            disabled={!canStart}
            onClick={onStartRace}
            className="btn !min-h-[92px] text-[30px]"
            style={tint('var(--yellow)')}
          >
            {unreadyGuests.length > 0 ? `あと${unreadyGuests.length}人` : 'スタート！'}
          </button>
        ) : (
          <button
            type="button"
            aria-pressed={me?.ready}
            onClick={onToggleReady}
            className="btn !min-h-[92px] text-[30px]"
            style={tint(me?.ready ? 'var(--green)' : 'var(--yellow)')}
          >
            {me?.ready && <Check className="h-8 w-8" strokeWidth={4} />}
            {me?.ready ? 'OK！' : '準備する'}
          </button>
        )}
      </div>
    </main>
  );
}
