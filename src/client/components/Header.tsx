import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Keyboard,
  LogOut,
  Moon,
  Sun,
  Type
} from 'lucide-react';
import {
  FONT_OPTIONS,
  type FontId,
  type UserPreferences
} from '../hooks/usePreferences.ts';
import type { RoomSnapshot } from '../../shared/types.ts';

interface HeaderProps {
  room: RoomSnapshot | null;
  prefs: UserPreferences;
  onToggleTheme: () => void;
  onChangeFont: (fontId: FontId) => void;
  onLeaveRoom: () => void;
}

export function Header({
  room,
  prefs,
  onToggleTheme,
  onChangeFont,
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
      <header className="h-14 border-b border-[var(--border-hairline)] bg-[var(--bg-page)]">
        <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-2 px-4 sm:px-6">
          {room ? (
            <button
              type="button"
              onClick={() => setConfirmLeaveOpen(true)}
              className="flex items-center gap-3 rounded-lg py-1 pr-2 text-left transition-opacity duration-150 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
              title="ルームから退出"
            >
              <span className="keycap" aria-hidden="true">
                <Keyboard className="h-4 w-4 text-[var(--text-primary)]" strokeWidth={1.5} />
              </span>
              <span className="text-[17px] font-semibold tracking-tight text-[var(--text-primary)]">
                Keyrace
              </span>
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <span className="keycap" aria-hidden="true">
                <Keyboard className="h-4 w-4 text-[var(--text-primary)]" strokeWidth={1.5} />
              </span>
              <span className="text-[17px] font-semibold tracking-tight text-[var(--text-primary)]">
                Keyrace
              </span>
            </div>
          )}

          <div className="flex items-center gap-2">
            <label
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-2.5 text-[12px] text-[var(--text-secondary)]"
              title="表示フォントを選択"
            >
              <Type className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.5} />
              <select
                aria-label="フォント選択"
                value={prefs.fontId}
                onChange={(e) => onChangeFont(e.target.value as FontId)}
                className="bg-transparent text-[12px] text-[var(--text-primary)] focus:outline-none"
              >
                {FONT_OPTIONS.map((opt) => (
                  <option
                    key={opt.id}
                    value={opt.id}
                    className="bg-[var(--bg-card)] text-[var(--text-primary)]"
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-2.5 text-[12px] text-[var(--text-secondary)] transition-colors duration-150 hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
              aria-label={prefs.theme === 'dark' ? 'ライトテーマに切り替え' : 'ダークテーマに切り替え'}
              title={prefs.theme === 'dark' ? 'ライトテーマへ' : 'ダークテーマへ'}
            >
              {prefs.theme === 'dark' ? (
                <Sun className="h-4 w-4" strokeWidth={1.5} />
              ) : (
                <Moon className="h-4 w-4" strokeWidth={1.5} />
              )}
              <span className="hidden md:inline">
                {prefs.theme === 'dark' ? 'ライト' : 'ダーク'}
              </span>
            </button>

            {room && (
              <>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex h-8 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-3 text-[13px] text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-raised)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                  title="招待リンクをコピー"
                >
                  <span className="hidden text-[var(--text-muted)] sm:inline">Room</span>
                  <span className="font-mono-tabular font-medium tracking-wider text-[var(--accent)]">
                    {room.code}
                  </span>
                  {copied ? (
                    <Check className="h-4 w-4 text-[var(--positive)]" strokeWidth={1.5} />
                  ) : (
                    <Copy className="h-4 w-4 text-[var(--text-secondary)]" strokeWidth={1.5} />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setConfirmLeaveOpen(true)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#f87171] px-3 text-[13px] font-medium text-[#141415] transition-colors duration-150 hover:bg-[#fca5a5] focus-visible:outline-2 focus-visible:outline-[var(--text-primary)]"
                >
                  <LogOut className="h-4 w-4" strokeWidth={1.5} />
                  <span className="hidden lg:inline">退出</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {confirmLeaveOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="leave-dialog-title"
          onClick={() => setConfirmLeaveOpen(false)}
        >
          <div
            className="w-full max-w-[380px] rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id="leave-dialog-title"
              className="text-[18px] font-medium text-[var(--text-primary)]"
            >
              ルームから退出しますか
            </h2>
            <p className="mt-2 text-[14px] text-[var(--text-secondary)]">
              退出すると現在のルームを離れてトップ画面に戻ります。
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmLeaveOpen(false)}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-raised)] px-4 text-[14px] font-medium text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-hover)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
              >
                キャンセル
              </button>
              <button
                type="button"
                onClick={handleConfirmLeave}
                className="inline-flex h-10 items-center justify-center rounded-lg bg-[#f87171] px-5 text-[14px] font-medium text-[#141415] transition-colors duration-150 hover:bg-[#fca5a5] focus-visible:outline-2 focus-visible:outline-[var(--text-primary)]"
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
