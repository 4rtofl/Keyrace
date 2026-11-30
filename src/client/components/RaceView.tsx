import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { RomajiEngine } from '../../shared/romaji.ts';
import { Flag, WifiOff } from 'lucide-react';
import type {
  GameMode,
  PromptDifficulty,
  PromptItem,
  RoomSnapshot
} from '../../shared/types.ts';
import { Avatar, seatColor, tint } from './ui.tsx';

interface RaceViewProps {
  room: RoomSnapshot;
  playerId: string;
  highlightNextKey: boolean;
  onSendProgress: (payload: {
    progress: number;
    promptIndex: number;
    wpm: number;
    accuracy: number;
    correctChars: number;
    mistakes: number;
  }) => void;
}

interface KeyHistoryEntry {
  id: number;
  key: string;
  ok: boolean;
}

function renderRubyText(display: string, ruby?: string): ReactNode {
  if (!ruby) return display;

  const nodes: ReactNode[] = [];
  const pattern = /\{([^|{}]+)\|([^|{}]+)\}/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(ruby)) !== null) {
    if (match.index > lastIdx) {
      nodes.push(ruby.slice(lastIdx, match.index));
    }
    nodes.push(
      <ruby key={key++}>
        {match[1]}
        <rt>{match[2]}</rt>
      </ruby>
    );
    lastIdx = match.index + match[0].length;
  }

  if (lastIdx < ruby.length) {
    nodes.push(ruby.slice(lastIdx));
  }

  return nodes;
}

function selectAdaptiveTier(mode: GameMode, wpm: number): PromptDifficulty {
  if (mode === 'code') {
    if (wpm >= 60) return 'hard';
    if (wpm < 35) return 'easy';
    return 'medium';
  }
  if (wpm >= 75) return 'hard';
  if (wpm < 45) return 'easy';
  return 'medium';
}

export function RaceView({
  room,
  playerId,
  highlightNextKey,
  onSendProgress
}: RaceViewProps) {
  const [activePrompts, setActivePrompts] = useState<PromptItem[]>(() => room.prompts);
  const [promptIndex, setPromptIndex] = useState(0);
  const [plainCursor, setPlainCursor] = useState(0);
  const [romajiTyped, setRomajiTyped] = useState('');
  const [romajiGuide, setRomajiGuide] = useState('');
  const [correctChars, setCorrectChars] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [flashError, setFlashError] = useState(false);
  const [finishedLocal, setFinishedLocal] = useState(false);
  const [keyHistory, setKeyHistory] = useState<KeyHistoryEntry[]>([]);
  const [nowTick, setNowTick] = useState(() => Date.now());

  const engineRef = useRef<RomajiEngine | null>(null);
  const keyIdRef = useRef(0);
  const correctCharsRef = useRef(0);
  const mistakesRef = useRef(0);
  const promptIndexRef = useRef(0);
  const plainCursorRef = useRef(0);
  const finishedLocalRef = useRef(false);
  const activePromptsRef = useRef<PromptItem[]>(room.prompts);
  const usedPromptIdsRef = useRef<Set<string>>(new Set(room.prompts.map((p) => p.id)));
  const progressHiddenRef = useRef(false);

  const totalPrompts = Math.max(room.totalPrompts || 6, room.prompts.length);

  const initPrompt = useCallback(
    (prompt: PromptItem | undefined) => {
      if (!prompt) return;
      if (room.mode === 'ja' && prompt.kana) {
        const eng = new RomajiEngine(prompt.kana);
        engineRef.current = eng;
        setRomajiTyped('');
        setRomajiGuide(eng.remainingGuide);
      } else {
        engineRef.current = null;
        plainCursorRef.current = 0;
        setPlainCursor(0);
      }
    },
    [room.mode]
  );

  // Reset local typing state whenever a new countdown/race starts
  useEffect(() => {
    if (room.phase === 'countdown') {
      const initial = [...room.prompts];
      activePromptsRef.current = initial;
      usedPromptIdsRef.current = new Set(initial.map((p) => p.id));
      setActivePrompts(initial);
      setPromptIndex(0);
      promptIndexRef.current = 0;
      setPlainCursor(0);
      plainCursorRef.current = 0;
      setCorrectChars(0);
      correctCharsRef.current = 0;
      setMistakes(0);
      mistakesRef.current = 0;
      setFinishedLocal(false);
      finishedLocalRef.current = false;
      progressHiddenRef.current = false;
      setKeyHistory([]);
      initPrompt(initial[0]);
    }
  }, [room.phase, room.prompts, initPrompt]);

  useEffect(() => {
    if (room.phase === 'racing' && !engineRef.current && room.mode === 'ja') {
      initPrompt(activePromptsRef.current[promptIndexRef.current]);
    }
  }, [room.phase, room.mode, initPrompt]);

  useEffect(() => {
    if (room.phase !== 'racing') return;
    const timer = window.setInterval(() => setNowTick(Date.now()), 200);
    return () => window.clearInterval(timer);
  }, [room.phase]);

  const pickNextPrompt = useCallback(
    (currentWpm: number): PromptItem | null => {
      const tier = selectAdaptiveTier(room.mode, currentWpm);
      const tierPool = room.secondHalfPools[tier] ?? [];
      const unusedInTier = tierPool.find((p) => !usedPromptIdsRef.current.has(p.id));
      if (unusedInTier) {
        usedPromptIdsRef.current.add(unusedInTier.id);
        return unusedInTier;
      }

      const fallbackPools = [
        ...room.secondHalfPools.medium,
        ...room.secondHalfPools.easy,
        ...room.secondHalfPools.hard
      ];
      const fallback = fallbackPools.find((p) => !usedPromptIdsRef.current.has(p.id));
      if (fallback) {
        usedPromptIdsRef.current.add(fallback.id);
        return fallback;
      }
      return null;
    },
    [room.mode, room.secondHalfPools]
  );

  const computeMetrics = useCallback(
    (nextCorrect: number, nextMistakes: number, nextPromptIdx: number, promptRatio: number) => {
      const startedAt = room.startedAt ?? Date.now();
      const elapsedMin = Math.max(1 / 60, (Date.now() - startedAt) / 60_000);
      const wpm = Math.round(nextCorrect / 5 / elapsedMin);
      const totalAttempts = nextCorrect + nextMistakes;
      const accuracy =
        totalAttempts === 0 ? 100 : Math.round((nextCorrect / totalAttempts) * 100);

      const progress =
        nextPromptIdx >= totalPrompts
          ? 100
          : Math.min(99, Math.round(((nextPromptIdx + promptRatio) / totalPrompts) * 100));

      return { progress, wpm, accuracy };
    },
    [room.startedAt, totalPrompts]
  );

  const pushKeyHistory = (key: string, ok: boolean) => {
    const label = key === ' ' ? 'Space' : key;
    keyIdRef.current += 1;
    const entry: KeyHistoryEntry = { id: keyIdRef.current, key: label, ok };
    setKeyHistory((prev) => [...prev.slice(-5), entry]);
  };

  useEffect(() => {
    if (room.phase !== 'racing') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === ' ' || e.key === 'Backspace' || e.key === 'Tab' || e.key === '/') {
        e.preventDefault();
      }
      if (e.key.length !== 1) return;
      if (finishedLocalRef.current) return;

      const idx = promptIndexRef.current;
      const prompt = activePromptsRef.current[idx];
      if (!prompt) return;

      let accepted = false;
      let promptDone = false;
      let promptRatio = 0;

      if (room.mode === 'ja' && engineRef.current) {
        const res = engineRef.current.inputKey(e.key);
        accepted = res.accepted;
        promptDone = res.completed;
        setRomajiTyped(engineRef.current.typedDisplay);
        setRomajiGuide(engineRef.current.remainingGuide);
        promptRatio = engineRef.current.progressRatio;
      } else {
        const cursor = plainCursorRef.current;
        const expected = prompt.target[cursor];
        if (e.key === expected) {
          accepted = true;
          const nextCursor = cursor + 1;
          plainCursorRef.current = nextCursor;
          setPlainCursor(nextCursor);
          promptDone = nextCursor >= prompt.target.length;
          promptRatio = nextCursor / Math.max(1, prompt.target.length);
        }
      }

      pushKeyHistory(e.key, accepted);

      if (accepted) {
        const nextCorrect = correctCharsRef.current + 1;
        correctCharsRef.current = nextCorrect;
        setCorrectChars(nextCorrect);

        if (promptDone) {
          const nextIdx = idx + 1;
          if (nextIdx >= totalPrompts) {
            finishedLocalRef.current = true;
            setFinishedLocal(true);
            const metrics = computeMetrics(nextCorrect, mistakesRef.current, nextIdx, 1);
            onSendProgress({
              progress: 100,
              promptIndex: totalPrompts - 1,
              wpm: metrics.wpm,
              accuracy: metrics.accuracy,
              correctChars: nextCorrect,
              mistakes: mistakesRef.current
            });
          } else {
            const metrics = computeMetrics(nextCorrect, mistakesRef.current, nextIdx, 0);
            const fadeoutActive = progressHiddenRef.current || metrics.progress >= 50;
            let nextPrompt: PromptItem | undefined;

            if (fadeoutActive) {
              const drawn = pickNextPrompt(metrics.wpm);
              if (drawn) {
                const updated = [...activePromptsRef.current];
                updated[nextIdx] = drawn;
                activePromptsRef.current = updated;
                setActivePrompts(updated);
                nextPrompt = drawn;
              }
            } else {
              nextPrompt = activePromptsRef.current[nextIdx];
              if (!nextPrompt) {
                const easyFallback = room.secondHalfPools.easy.find(
                  (p) => !usedPromptIdsRef.current.has(p.id)
                );
                if (easyFallback) {
                  usedPromptIdsRef.current.add(easyFallback.id);
                  const updated = [...activePromptsRef.current];
                  updated[nextIdx] = easyFallback;
                  activePromptsRef.current = updated;
                  setActivePrompts(updated);
                  nextPrompt = easyFallback;
                }
              }
            }

            if (!nextPrompt) {
              finishedLocalRef.current = true;
              setFinishedLocal(true);
              onSendProgress({
                progress: 100,
                promptIndex: totalPrompts - 1,
                wpm: metrics.wpm,
                accuracy: metrics.accuracy,
                correctChars: nextCorrect,
                mistakes: mistakesRef.current
              });
              return;
            }

            promptIndexRef.current = nextIdx;
            setPromptIndex(nextIdx);
            initPrompt(nextPrompt);
            onSendProgress({
              progress: metrics.progress,
              promptIndex: nextIdx,
              wpm: metrics.wpm,
              accuracy: metrics.accuracy,
              correctChars: nextCorrect,
              mistakes: mistakesRef.current
            });
          }
        } else {
          const metrics = computeMetrics(nextCorrect, mistakesRef.current, idx, promptRatio);
          onSendProgress({
            progress: metrics.progress,
            promptIndex: idx,
            wpm: metrics.wpm,
            accuracy: metrics.accuracy,
            correctChars: nextCorrect,
            mistakes: mistakesRef.current
          });
        }
      } else {
        const nextMistakes = mistakesRef.current + 1;
        mistakesRef.current = nextMistakes;
        setMistakes(nextMistakes);
        setFlashError(true);
        window.setTimeout(() => setFlashError(false), 160);

        const metrics = computeMetrics(
          correctCharsRef.current,
          nextMistakes,
          idx,
          room.mode === 'ja' && engineRef.current
            ? engineRef.current.progressRatio
            : plainCursorRef.current / Math.max(1, prompt.target.length)
        );
        onSendProgress({
          progress: metrics.progress,
          promptIndex: idx,
          wpm: metrics.wpm,
          accuracy: metrics.accuracy,
          correctChars: correctCharsRef.current,
          mistakes: nextMistakes
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    room.phase,
    room.mode,
    totalPrompts,
    computeMetrics,
    initPrompt,
    pickNextPrompt,
    onSendProgress
  ]);

  const currentPrompt = activePrompts[promptIndex];

  const elapsedSec =
    room.phase === 'racing' && room.startedAt
      ? ((nowTick - room.startedAt) / 1000).toFixed(1)
      : '0.0';

  const totalAttempts = correctChars + mistakes;
  const localAcc =
    totalAttempts === 0 ? 100 : Math.round((correctChars / totalAttempts) * 100);
  const localWpm =
    room.phase === 'racing' && room.startedAt
      ? Math.round(correctChars / 5 / Math.max(1 / 60, (nowTick - room.startedAt) / 60_000))
      : 0;

  const progressHidden =
    room.phase === 'racing' && room.players.some((p) => p.progress >= 50);

  useEffect(() => {
    progressHiddenRef.current = progressHidden;
  }, [progressHidden]);

  const sortedPlayers = useMemo(
    () => [...room.players].sort((a, b) => a.seat - b.seat),
    [room.players]
  );

  const myRank = room.players.find((p) => p.id === playerId)?.rank;
  const countdown = room.countdownSeconds ?? 3;

  const typedClass = 'text-[var(--text-dim)] opacity-60';
  const cursorClass = highlightNextKey
    ? 'rounded-[5px] bg-[var(--yellow)] text-[var(--ink)] shadow-[0_0_0_2px_var(--yellow)]'
    : '';

  return (
    <main className="mx-auto max-w-[1040px] px-4 pb-10 sm:px-6">
      <section
        className={`panel p-5 sm:p-7 ${
          flashError ? 'shake !border-[var(--red)] !shadow-[0_8px_0_var(--red)]' : ''
        }`}
      >
        {room.phase === 'countdown' ? (
          <div className="flex min-h-[330px] flex-col items-center justify-center gap-8">
            <span
              key={countdown}
              className="countdown-pop keycap !h-48 !w-48 !rounded-[40px] !border-b-[20px] text-[110px]"
              style={tint(['var(--pink)', 'var(--yellow)', 'var(--cyan)'][(countdown - 1) % 3])}
            >
              {countdown}
            </span>
            <span className="font-pop rounded-full border-[3px] border-[var(--line)] bg-white px-4 py-1 text-[15px] text-[var(--ink)]">
              半角英数にしてね
            </span>
          </div>
        ) : finishedLocal ? (
          <div className="flex min-h-[330px] flex-col items-center justify-center gap-4">
            <span className="countdown-pop font-display -rotate-3 text-[64px] text-[var(--text)] sm:text-[88px]">
              ゴール！
            </span>
            {myRank != null && (
              <span className="pop-in keycap !h-16 px-5 text-[28px]" style={tint('var(--yellow)')}>
                {myRank}位
              </span>
            )}
          </div>
        ) : currentPrompt ? (
          <div className="flex min-h-[330px] flex-col">
            <div className="flex items-center gap-4">
              <div
                className="flex flex-1 gap-1.5"
                role="progressbar"
                aria-label="問題"
                aria-valuemin={1}
                aria-valuemax={totalPrompts}
                aria-valuenow={promptIndex + 1}
              >
                {Array.from({ length: totalPrompts }, (_, i) => (
                  <span
                    key={i}
                    className={`h-4 flex-1 rounded-full border-[3px] border-[var(--line)] ${
                      i < promptIndex
                        ? 'bg-[var(--green)]'
                        : i === promptIndex
                          ? 'bg-[var(--yellow)]'
                          : 'bg-[var(--well)]'
                    }`}
                  />
                ))}
              </div>
              <span className="font-display w-[92px] text-right text-[24px]">
                {elapsedSec}
                <span className="text-[13px] text-[var(--text-dim)]">s</span>
              </span>
            </div>

            <div className="flex flex-1 flex-col justify-center py-5">
              {room.mode === 'ja' ? (
                <>
                  <p className="font-typing break-words text-center text-[30px] font-bold leading-[1.7] sm:text-[40px]">
                    {renderRubyText(currentPrompt.display, currentPrompt.ruby)}
                  </p>
                  <div className="font-typing mt-3 rounded-[20px] border-[3px] border-[var(--line)] bg-[var(--well)] px-5 py-4 text-center text-[24px] leading-relaxed tracking-wide break-all sm:text-[28px]">
                    <span className={typedClass}>{romajiTyped}</span>
                    {romajiGuide.length > 0 && (
                      <>
                        <span className={cursorClass}>{romajiGuide[0]}</span>
                        <span>{romajiGuide.slice(1)}</span>
                      </>
                    )}
                  </div>
                </>
              ) : (
                <div
                  className={`font-typing rounded-[20px] border-[3px] border-[var(--line)] bg-[var(--well)] px-6 py-7 text-[26px] leading-[1.8] sm:text-[32px] ${
                    room.mode === 'en' ? '[overflow-wrap:anywhere]' : 'break-all'
                  }`}
                >
                  <span className={typedClass}>{currentPrompt.target.slice(0, plainCursor)}</span>
                  {plainCursor < currentPrompt.target.length && (
                    <>
                      <span className={cursorClass}>
                        {currentPrompt.target[plainCursor] === ' '
                          ? '\u00a0'
                          : currentPrompt.target[plainCursor]}
                      </span>
                      <span>{currentPrompt.target.slice(plainCursor + 1)}</span>
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-end gap-5">
                <span className="font-display text-[52px] leading-none">
                  {localWpm}
                  <span className="ml-1 text-[14px] text-[var(--text-dim)]">WPM</span>
                </span>
                <span className="font-display text-[26px] leading-none">
                  {localAcc}
                  <span className="text-[14px] text-[var(--text-dim)]">%</span>
                </span>
                <span className="font-display text-[26px] leading-none text-[var(--red)]">
                  {mistakes}
                  <span className="ml-1 text-[14px]">ミス</span>
                </span>
              </div>

              <div className="flex h-11 items-center gap-1.5" aria-hidden="true">
                {keyHistory.map((item) => (
                  <span
                    key={item.id}
                    className="keycap pop-in"
                    style={tint(item.ok ? 'var(--green)' : 'var(--red)')}
                  >
                    {item.key}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </section>

      {/* Race track. Everyone's position is hidden once anyone reaches 50%. */}
      <section
        className={`panel mt-7 grid gap-x-5 gap-y-3 p-4 sm:p-5 ${
          sortedPlayers.length > 4 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
        }`}
      >
        {sortedPlayers.map((p) => {
          const isSelf = p.id === playerId;
          const offline = !p.connected && !p.isBot;
          return (
            <div
              key={p.id}
              className={`flex items-center gap-3 ${offline ? 'opacity-50 grayscale' : ''}`}
            >
              <span
                className={`font-pop flex w-[96px] shrink-0 items-center gap-1 text-[12px] sm:w-[120px] ${
                  isSelf ? 'rounded-full bg-[var(--yellow)] px-2 py-1 text-[var(--ink)]' : 'px-2'
                }`}
              >
                {offline && <WifiOff className="h-3.5 w-3.5 shrink-0" aria-label="切断" />}
                <span className="truncate">{p.name}</span>
              </span>

              <div className="relative h-11 min-w-0 flex-1 overflow-hidden rounded-full border-[3px] border-[var(--line)] bg-[var(--well)]">
                <div className="checkered absolute inset-y-0 right-0 w-6" />
                <div
                  aria-hidden={progressHidden}
                  className={`absolute inset-0 transition-opacity duration-700 ${
                    progressHidden ? 'opacity-0' : ''
                  }`}
                >
                  <div className="absolute inset-y-0 right-10 left-1">
                    <div
                      className="absolute inset-y-2 left-0 rounded-full transition-[width] duration-150 ease-out"
                      style={{ width: `${p.progress}%`, backgroundColor: seatColor(p.seat) }}
                    />
                    <div
                      className="absolute top-0.5 transition-[left] duration-150 ease-out"
                      style={{ left: `${p.progress}%` }}
                    >
                      <Avatar player={p} size={34} />
                    </div>
                  </div>
                </div>
                {progressHidden && (
                  <div className="fog font-display absolute inset-0 flex items-center justify-center text-[18px] tracking-[0.5em] text-[var(--text)]">
                    ???
                  </div>
                )}
              </div>

              <span className="font-display flex w-[74px] shrink-0 items-center justify-end gap-1 text-[18px]">
                {progressHidden ? (
                  <span className="text-[var(--text-dim)]">??</span>
                ) : p.rank !== null ? (
                  <>
                    <Flag className="h-4 w-4" fill="currentColor" />
                    {p.rank}位
                  </>
                ) : (
                  <>
                    {p.wpm}
                    <span className="text-[10px] text-[var(--text-dim)]">WPM</span>
                  </>
                )}
              </span>
            </div>
          );
        })}
      </section>
    </main>
  );
}
