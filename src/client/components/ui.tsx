import { useId, type CSSProperties } from 'react';
import { Bot } from 'lucide-react';
import type { GameMode, PlayerState } from '../../shared/types.ts';

/** Sets the fill colour read by `.btn` and `.keycap`. */
export function tint(color: string): CSSProperties {
  return { '--c': color } as CSSProperties;
}

export function seatColor(seat: number): string {
  return `var(--p${seat % 8})`;
}

/* tier-list colours, best first */
export const RANK_COLORS = [
  '#ff7f7f',
  '#ffbf7f',
  '#ffdf7f',
  '#ffff7f',
  '#bfff7f',
  '#7fff7f',
  '#7fffff',
  '#7fbfff',
  '#9f9fff',
  '#df9fff'
];

const MODES: Array<{ id: GameMode; glyph: string; label: string; color: string }> = [
  { id: 'ja', glyph: 'あ', label: '日本語', color: 'var(--pink)' },
  { id: 'en', glyph: 'A', label: 'English', color: 'var(--cyan)' },
  { id: 'code', glyph: '{ }', label: 'Code', color: 'var(--green)' }
];

export const MODE_IDS: GameMode[] = MODES.map((m) => m.id);

export function modeColor(mode: GameMode): string {
  return MODES.find((m) => m.id === mode)!.color;
}

export function modeLabel(mode: GameMode): string {
  return MODES.find((m) => m.id === mode)!.label;
}

export function ModePicker({
  value,
  onChange,
  readOnly = false
}: {
  value: GameMode;
  onChange: (mode: GameMode) => void;
  readOnly?: boolean;
}) {
  return (
    <div className="grid grid-cols-3 gap-3" role="group" aria-label="出題モード">
      {MODES.map((m) => {
        const active = value === m.id;
        return (
          <button
            key={m.id}
            type="button"
            aria-pressed={active}
            disabled={readOnly}
            onClick={() => onChange(m.id)}
            style={tint(active ? m.color : 'var(--well)')}
            className={`flex min-w-0 flex-col items-center gap-1 rounded-[20px] border-[3px] border-[var(--line)] bg-[var(--c)] px-2 py-3 transition-transform duration-150 enabled:cursor-pointer enabled:hover:-translate-y-0.5 ${
              active
                ? '-translate-y-1 text-[var(--ink)] shadow-[0_7px_0_var(--line)]'
                : 'text-[var(--text-dim)] shadow-[0_3px_0_var(--line)]'
            }`}
          >
            <span className="font-display text-[28px] leading-[1.2] whitespace-nowrap">{m.glyph}</span>
            <span className="font-pop text-[13px]">{m.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Avatar({
  player,
  size = 40,
  color = seatColor(player.seat)
}: {
  player: PlayerState;
  size?: number;
  color?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className="keycap font-pop"
      style={{
        ...tint(color),
        width: size,
        minWidth: size,
        height: size,
        padding: 0,
        borderRadius: size * 0.28,
        borderBottomWidth: Math.max(5, size * 0.12),
        fontSize: size * 0.42
      }}
    >
      {player.isBot ? (
        <Bot style={{ width: size * 0.55, height: size * 0.55 }} strokeWidth={2.5} />
      ) : (
        Array.from(player.name)[0]
      )}
    </span>
  );
}

export function Logo({ size, wave = false }: { size: number; wave?: boolean }) {
  return (
    <span className="inline-flex" style={{ gap: size * 0.1 }} role="img" aria-label="Keyrace">
      {Array.from('KEYRACE').map((letter, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={`keycap key-drop ${wave ? 'key-wave' : ''}`}
          style={{
            ...tint(`var(--p${[0, 4, 2, 3, 1, 5, 6][i]})`),
            width: size,
            minWidth: size,
            height: size * 1.08,
            padding: 0,
            borderRadius: size * 0.24,
            borderWidth: size > 30 ? 3 : 2,
            borderBottomWidth: Math.max(4, size * 0.14),
            fontSize: size * 0.52,
            rotate: `${i % 2 === 0 ? -5 : 4}deg`,
            // the second delay starts the wave after the keys have landed
            animationDelay: `${i * 55}ms, ${900 + i * 110}ms`
          }}
        >
          {letter}
        </span>
      ))}
    </span>
  );
}

export function WpmHelp() {
  const id = useId();
  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        className="font-pop cursor-pointer rounded-full border-[3px] border-dashed border-current px-3 py-0.5 text-[12px] opacity-75 hover:opacity-100"
      >
        WPMとは？
      </button>

      <div
        id={id}
        popover="auto"
        aria-label="WPMとは"
        className="panel popup pop-in w-[min(420px,calc(100%-32px))] p-6 text-center"
      >
        <p className="font-display text-[48px] leading-none">WPM</p>
        <p className="font-pop mt-2 text-[15px]">1分間に何語打てるか（Words Per Minute）</p>

        <div className="mt-6 flex items-center justify-center gap-1.5">
          {Array.from('hello').map((ch, i) => (
            <span key={i} className="keycap" style={tint(seatColor(i))}>
              {ch}
            </span>
          ))}
          <span className="font-display ml-2 text-[22px] whitespace-nowrap">= 1語</span>
        </div>
        <p className="font-pop mt-2 text-[13px] text-[var(--text-dim)]">正しく打った5キーで1語</p>

        <div className="font-display mt-5 rounded-[20px] border-[3px] border-[var(--line)] bg-[var(--well)] px-3 py-4 text-[20px]">
          1分で300キー
          <span className="mt-1 block text-[30px]">= 60 WPM</span>
        </div>
        <p className="font-pop mt-3 text-[13px] text-[var(--text-dim)]">
          ミスは数えません。日本語はローマ字のキー数です
        </p>

        <button
          type="button"
          popoverTarget={id}
          popoverTargetAction="hide"
          className="btn mt-5 w-full"
          style={tint('var(--yellow)')}
        >
          OK
        </button>
      </div>
    </>
  );
}

export function About() {
  return (
    <>
      <button
        type="button"
        popoverTarget="about"
        className="font-pop cursor-pointer text-[13px] text-white/70 underline underline-offset-4 hover:text-white"
      >
        このサイトについて
      </button>

      <div
        id="about"
        popover="auto"
        aria-label="このサイトについて"
        className="panel popup pop-in w-[min(460px,calc(100%-32px))] p-6"
      >
        <dl className="space-y-5 text-[14px] leading-relaxed">
          <div>
            <dt className="font-display mb-1 text-[16px]">ランキングに公開される</dt>
            <dd>
              完走すると、ニックネーム・速度・正確率・ミス数・日時をサーバーに保存します。本名は入れないでください。不適切な名前や不自然な記録は載せません。
            </dd>
          </div>
          <div>
            <dt className="font-display mb-1 text-[16px]">このブラウザに残る</dt>
            <dd>ニックネームと、表示と音の設定</dd>
          </div>
          <div>
            <dt className="font-display mb-1 text-[16px]">外部への通信</dt>
            <dd>文字の表示に Google Fonts を読み込みます</dd>
          </div>
          <div>
            <dt className="font-display mb-1 text-[16px]">不具合・記録の削除</dt>
            <dd>
              <a
                href="https://github.com/yu1sh/Keyrace/issues"
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-4"
              >
                GitHub Issues
              </a>
            </dd>
          </div>
        </dl>
        <button
          type="button"
          popoverTarget="about"
          popoverTargetAction="hide"
          className="btn mt-6 w-full"
          style={tint('var(--yellow)')}
        >
          OK
        </button>
      </div>
    </>
  );
}
