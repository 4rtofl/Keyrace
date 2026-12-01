import { Logo, tint } from './ui.tsx';

/** The first click is what lets a browser start the music. */
export function StartScreen({ onStart }: { onStart: () => void }) {
  return (
    <button
      type="button"
      autoFocus
      onClick={onStart}
      // The whole page is the button, so a focus ring would only frame the window.
      className="flex min-h-screen w-full cursor-pointer flex-col items-center justify-center gap-12 px-4 !outline-none"
    >
      <span className="sm:hidden">
        <Logo size={40} wave />
      </span>
      <span className="hidden sm:inline">
        <Logo size={88} wave />
      </span>
      <span className="btn pop-in !min-h-[72px] !px-8 text-[22px]" style={tint('var(--yellow)')}>
        クリックしてはじめる
      </span>
    </button>
  );
}
