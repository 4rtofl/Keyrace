import { useEffect, useState } from 'react';
import { Check, Copy, LogOut, Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import {
  FONT_OPTIONS,
  type FontId,
  type SoundChannel,
  type SoundSetting,
  type UserPreferences
} from '../hooks/usePreferences.ts';
import type { RoomSnapshot } from '../../shared/types.ts';
import { Logo, tint } from './ui.tsx';

const SOUND_CHANNELS: Array<{ id: SoundChannel; label: string }> = [
  { id: 'bgm', label: 'BGM' },
  { id: 'sfx', label: '効果音' }
];

interface HeaderProps {
  room: RoomSnapshot | null;
  prefs: UserPreferences;
  onToggleTheme: () => void;
  onChangeFont: (fontId: FontId) => void;
  onToggleHighlight: () => void;
  onChangeSound: (channel: SoundChannel, patch: Partial<SoundSetting>) => void;
  onLeaveRoom: () => void;
}

export function Header({
  room,
  prefs,
  onToggleTheme,
  onChangeFont,
  onToggleHighlight,
  onChangeSound,
  onLeaveRoom
}: HeaderProps) {
  const [copied, setCopied] = useState(false);
  const [confirmLeaveOpen, setConfirmLeaveOpen] = useState(false);

  useEffect(() => {
    if (!room) {
      setConfirmLeaveOpen(false);
    }
  }, [room]);

  useEffect(() => {
    if (!confirmLeaveOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setConfirmLeaveOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmLeaveOpen]);

  const handleCopyCode = async () => {
    if (!room) return;
    const url = `${window.location.origin}/?room=${room.code}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleConfirmLeave = () => {
    setConfirmLeaveOpen(false);
    onLeaveRoom();
  };

  return (
    <>
      <header className="mx-auto flex min-h-20 max-w-[1120px] items-center justify-between gap-2 px-4 py-2 sm:px-6">
        <div>
          {/* The landing page shows the large logo instead. */}
          {room && (
            <button
              type="button"
              onClick={() => setConfirmLeaveOpen(true)}
              className="hidden cursor-pointer rounded-lg md:inline-flex"
              title="ルームから退出"
            >
              <Logo size={26} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onToggleHighlight}
            // Not focused on click: it is used mid-race, where Space must not press it again.
            onMouseDown={(e) => e.preventDefault()}
            className="btn font-typing !min-h-11 w-11 !px-0 text-[17px]"
            aria-pressed={prefs.highlightNextKey}
            aria-label="次のキーのハイライト"
            title={`次のキーのハイライト：${prefs.highlightNextKey ? 'オン' : 'オフ'}`}
          >
            <span
              className={`rounded-[6px] border-2 border-[var(--ink)] px-1.5 ${
                prefs.highlightNextKey ? 'bg-[var(--yellow)]' : 'border-dashed opacity-60'
              }`}
            >
              a
            </span>
          </button>

          <button
            type="button"
            popoverTarget="font-picker"
            className="btn font-typing !min-h-11 !px-4 text-[17px]"
            aria-label="フォントを選ぶ"
            title="フォント"
          >
            あA
          </button>

          <div
            id="font-picker"
            popover="auto"
            aria-label="フォント"
            className="panel popup pop-in w-[min(680px,calc(100%-32px))] p-4 sm:p-6"
          >
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {FONT_OPTIONS.map((opt) => {
                const active = prefs.fontId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-font={opt.id}
                    aria-pressed={active}
                    popoverTarget="font-picker"
                    popoverTargetAction="hide"
                    onClick={() => onChangeFont(opt.id)}
                    style={tint(active ? 'var(--yellow)' : 'var(--well)')}
                    className={`flex min-w-0 cursor-pointer flex-col items-center gap-1.5 rounded-[20px] border-[3px] border-[var(--line)] bg-[var(--c)] px-2 py-4 shadow-[0_4px_0_var(--line)] transition-transform duration-150 hover:-translate-y-0.5 ${
                      active ? 'text-[var(--ink)]' : ''
                    }`}
                  >
                    <span className="font-typing text-[22px] font-bold whitespace-nowrap">
                      指先で勝負
                    </span>
                    <span className="font-typing text-[16px] whitespace-nowrap">
                      Race 0O 1lI {'{}'}
                    </span>
                    <span className="font-pop text-[12px] opacity-70">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            popoverTarget="sound-settings"
            // Like the highlight button, the sound controls must not keep focus mid-race.
            onMouseDown={(e) => e.preventDefault()}
            className="btn !min-h-11 w-11 !px-0"
            aria-label="音の設定"
            title="音"
          >
            {prefs.bgm.on || prefs.sfx.on ? (
              <Volume2 className="h-5 w-5" strokeWidth={2.5} />
            ) : (
              <VolumeX className="h-5 w-5" strokeWidth={2.5} />
            )}
          </button>

          <div
            id="sound-settings"
            popover="auto"
            aria-label="音の設定"
            className="panel popup pop-in w-[min(420px,calc(100%-32px))] p-6"
          >
            <div className="space-y-4">
              {SOUND_CHANNELS.map(({ id, label }) => {
                const { on, volume } = prefs[id];
                return (
                  <div key={id} className="flex items-center gap-4">
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => onChangeSound(id, { on: !on })}
                      aria-pressed={on}
                      className="btn w-32 shrink-0 !px-3"
                      style={tint(on ? 'var(--yellow)' : 'var(--well)')}
                    >
                      <span className={`flex items-center gap-2 ${on ? '' : 'text-[var(--text-dim)]'}`}>
                        {on ? (
                          <Volume2 className="h-5 w-5" strokeWidth={2.5} />
                        ) : (
                          <VolumeX className="h-5 w-5" strokeWidth={2.5} />
                        )}
                        {label}
                      </span>
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={volume}
                      onChange={(e) => onChangeSound(id, { volume: Number(e.target.value) })}
                      // preventDefault on mousedown would stop dragging, so let go afterwards.
                      onPointerUp={(e) => e.currentTarget.blur()}
                      aria-label={`${label}の音量`}
                      className={`h-11 min-w-0 flex-1 cursor-pointer accent-[var(--pink)] ${
                        on ? '' : 'opacity-40'
                      }`}
                    />
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              popoverTarget="sound-settings"
              popoverTargetAction="hide"
              onMouseDown={(e) => e.preventDefault()}
              className="btn mt-6 w-full"
              style={tint('var(--yellow)')}
            >
              OK
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="btn !min-h-11 w-11 !px-0"
            aria-label={prefs.theme === 'dark' ? 'ライトテーマに切り替え' : 'ダークテーマに切り替え'}
            title={prefs.theme === 'dark' ? 'ライトテーマへ' : 'ダークテーマへ'}
          >
            {prefs.theme === 'dark' ? (
              <Sun className="h-5 w-5" strokeWidth={2.5} />
            ) : (
              <Moon className="h-5 w-5" strokeWidth={2.5} />
            )}
          </button>

          {/* The lobby has its own large room code. */}
          {room && room.phase !== 'lobby' && (
            <button
              type="button"
              onClick={handleCopyCode}
              className="btn font-display !min-h-11 !px-4 tracking-widest"
              style={tint('var(--yellow)')}
              title="招待リンクをコピー"
            >
              {room.code}
              {copied ? (
                <Check className="h-4 w-4" strokeWidth={3} />
              ) : (
                <Copy className="h-4 w-4" strokeWidth={2.5} />
              )}
            </button>
          )}

          {room && (
            <button
              type="button"
              onClick={() => setConfirmLeaveOpen(true)}
              className="btn !min-h-11 !px-3 sm:!px-4"
              style={tint('var(--red)')}
              aria-label="退出"
            >
              <LogOut className="h-5 w-5" strokeWidth={2.5} />
              <span className="hidden sm:inline">退出</span>
            </button>
          )}
        </div>
      </header>

      {confirmLeaveOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0a0129]/75 px-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="leave-dialog-title"
          onClick={() => setConfirmLeaveOpen(false)}
        >
          <div
            className="panel pop-in w-full max-w-[380px] p-7 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="leave-dialog-title" className="font-display text-[24px]">
              退出する？
            </h2>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button type="button" onClick={() => setConfirmLeaveOpen(false)} className="btn">
                やめる
              </button>
              <button
                type="button"
                onClick={handleConfirmLeave}
                className="btn"
                style={tint('var(--red)')}
              >
                退出
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
