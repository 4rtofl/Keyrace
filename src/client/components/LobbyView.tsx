import { useState } from 'react';
import { Bot, Check, Copy, Minus, Play, Plus, Trash2, User } from 'lucide-react';
import type { GameMode, RoomSnapshot } from '../../shared/types.ts';

interface LobbyViewProps {
  room: RoomSnapshot;
  playerId: string;
  onToggleReady: () => void;
  onSetMode: (mode: GameMode) => void;
  onSetBotCount: (count: number) => void;
  onAddBot: () => void;
  onRemoveBot: (botId: string) => void;
  onStartRace: () => void;
}

const MODE_LABELS: Array<{ id: GameMode; label: string }> = [
  { id: 'ja', label: '日本語' },
  { id: 'en', label: 'English' },
  { id: 'code', label: 'Code' }
];

export function LobbyView({
  room,
  playerId,
  onToggleReady,
  onSetMode,
  onSetBotCount,
  onAddBot,
  onRemoveBot,
  onStartRace
}: LobbyViewProps) {
  const [copied, setCopied] = useState(false);

  const me = room.players.find((p) => p.id === playerId);
  const isHost = Boolean(me?.isHost);
  const humanCount = room.players.filter((p) => !p.isBot).length;
  const botCount = room.players.filter((p) => p.isBot).length;
  const maxBots = Math.max(0, room.maxPlayers - humanCount);
  const unreadyGuests = room.players.filter((p) => !p.isBot && !p.isHost && !p.ready);
  const canStart = isHost && unreadyGuests.length === 0 && room.players.length >= 1;
  const hasEmptySlot = room.players.length < room.maxPlayers;

  const sortedPlayers = [...room.players].sort((a, b) => a.seat - b.seat);
  const inviteUrl = `${window.location.origin}/?room=${room.code}`;

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore if clipboard blocked
    }
  };

  return (
    <main className="surface-enter mx-auto max-w-[1080px] px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-[13px] text-[var(--text-muted)]">
            待機ロビー（{room.players.length} / {room.maxPlayers} 人）
          </p>
          <h1 className="mt-1 flex items-center gap-3 text-[28px] font-medium tracking-tight text-[var(--text-primary)]">
            <span>ルーム</span>
            <span className="font-mono-tabular text-[var(--accent)]">{room.code}</span>
          </h1>
        </div>

        <button
          type="button"
          onClick={handleCopyInvite}
          className="inline-flex h-10 items-center gap-2 self-start rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] px-4 text-[13px] font-medium text-[var(--text-primary)] shadow-[var(--card-shadow)] transition-colors duration-150 hover:bg-[var(--bg-raised)] focus-visible:outline-2 focus-visible:outline-[var(--accent)] sm:self-auto"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-[var(--positive)]" strokeWidth={1.5} />
              <span>招待リンクをコピーしました</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 text-[var(--text-secondary)]" strokeWidth={1.5} />
              <span>招待リンクをコピー</span>
            </>
          )}
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left: Players list + single '+' empty card when < maxPlayers */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
          {sortedPlayers.map((player, idx) => {
            const isSelf = player.id === playerId;
            return (
              <div
                key={player.id}
                className={`flex h-20 items-center justify-between rounded-xl border bg-[var(--bg-card)] px-4 shadow-[var(--card-shadow)] ${
                  isSelf
                    ? 'border-[var(--accent-border)]'
                    : 'border-[var(--border-hairline)]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono-tabular text-[12px] text-[var(--text-muted)]">
                    0{idx + 1}
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-raised)]">
                    {player.isBot ? (
                      <Bot className="h-4 w-4 text-[var(--text-secondary)]" strokeWidth={1.5} />
                    ) : (
                      <User
                        className={`h-4 w-4 ${
                          isSelf ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)]'
                        }`}
                        strokeWidth={1.5}
                      />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[15px] font-medium text-[var(--text-primary)]">
                        {player.name}
                      </span>
                      {player.isHost && (
                        <span className="keycap text-[11px] text-[var(--accent)]">Host</span>
                      )}
                      {isSelf && !player.isHost && (
                        <span className="text-[12px] text-[var(--accent)]">あなた</span>
                      )}
                    </div>
                    {player.isBot && (
                      <p className="mt-0.5 text-[12px] text-[var(--text-muted)]">
                        目標速度 {player.botWpm ?? 60} WPM
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {player.isBot && isHost ? (
                    <button
                      type="button"
                      onClick={() => onRemoveBot(player.id)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-raised)] text-[var(--text-secondary)] transition-colors duration-150 hover:text-[var(--negative)]"
                      title="ボットを削除"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                  ) : (
                    <span
                      className={`inline-flex items-center gap-1.5 text-[12px] font-medium ${
                        player.ready ? 'text-[var(--positive)]' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          player.ready ? 'bg-[var(--positive)]' : 'bg-[var(--track-other)]'
                        }`}
                      />
                      {player.ready ? 'Ready' : 'Not ready'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}

          {hasEmptySlot &&
            (isHost ? (
              <button
                type="button"
                onClick={onAddBot}
                className="flex h-20 items-center justify-center gap-2.5 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-page)] px-4 text-[var(--text-muted)] transition-colors duration-150 hover:border-[var(--accent)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                title="クリックしてボットを追加（URL共有で他の人も参加可能）"
              >
                <Plus className="h-5 w-5" strokeWidth={1.5} />
                <span className="text-[13px]">ボットを追加 / 参加待ち</span>
              </button>
            ) : (
              <div className="flex h-20 items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-page)] px-4 text-[var(--text-muted)]">
                <Plus className="h-5 w-5" strokeWidth={1.5} />
                <span className="text-[13px]">参加待ち</span>
              </div>
            ))}
        </section>

        {/* Right: Settings & Start / Ready panel */}
        <section className="space-y-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-5 shadow-[var(--card-shadow)] lg:col-span-5">
          <div>
            <span className="block text-[12px] text-[var(--text-muted)]">
              出題モード（全{room.totalPrompts}問）
            </span>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {MODE_LABELS.map((item) => {
                const active = room.mode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={!isHost}
                    onClick={() => onSetMode(item.id)}
                    className={`h-9 rounded-lg border px-2 text-[12px] font-medium transition-colors duration-150 ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--bg-raised)] text-[var(--text-primary)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] disabled:hover:bg-[var(--bg-page)]'
                    } disabled:cursor-default`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-[var(--border-hairline)] pt-4">
            <div className="flex items-center justify-between">
              <span className="text-[12px] text-[var(--text-muted)]">
                ボット人数（0〜{maxBots}体）
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!isHost || botCount <= 0}
                  onClick={() => onSetBotCount(botCount - 1)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-raised)] text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-hover)] disabled:opacity-40"
                  aria-label="ボットを1体減らす"
                >
                  <Minus className="h-4 w-4" strokeWidth={1.5} />
                </button>
                <span className="font-mono-tabular min-w-[28px] text-center text-[15px] font-medium text-[var(--text-primary)]">
                  {botCount}
                </span>
                <button
                  type="button"
                  disabled={!isHost || botCount >= maxBots}
                  onClick={() => onSetBotCount(botCount + 1)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-raised)] text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-hover)] disabled:opacity-40"
                  aria-label="ボットを1体増やす"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-3 border-t border-[var(--border-hairline)] pt-4">
            <p className="text-[12px] text-[var(--text-muted)]">
              {unreadyGuests.length > 0
                ? `準備完了を待っています（残り${unreadyGuests.length}人）`
                : room.players.length < room.maxPlayers
                  ? '最大8人まで追加参加を待つこともできます'
                  : '全員の準備が整いました'}
            </p>

            {isHost ? (
              <button
                type="button"
                disabled={!canStart}
                onClick={onStartRace}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-6 text-[14px] font-medium text-[var(--accent-ink)] shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] transition-colors duration-150 hover:bg-[var(--accent-hover)] disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-[var(--text-primary)]"
              >
                <Play className="h-4 w-4" strokeWidth={1.5} />
                <span>
                  {unreadyGuests.length > 0
                    ? `待機中（残り${unreadyGuests.length}人）`
                    : '対戦開始'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onToggleReady}
                className={`inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg px-6 text-[14px] font-medium transition-colors duration-150 ${
                  me?.ready
                    ? 'border border-[var(--positive-border)] bg-[var(--bg-raised)] text-[var(--positive)]'
                    : 'bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]'
                }`}
              >
                <Check className="h-4 w-4" strokeWidth={1.5} />
                <span>{me?.ready ? '準備完了を解除' : '準備完了にする'}</span>
              </button>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
