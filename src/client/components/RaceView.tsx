import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { RomajiEngine } from '../../shared/romaji.ts';
import type {
  GameMode,
  PromptDifficulty,
  PromptItem,
  RoomSnapshot
} from '../../shared/types.ts';

interface RaceViewProps {
  room: RoomSnapshot;
  playerId: string;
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

export function RaceView({ room, playerId, onSendProgress }: RaceViewProps) {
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

  return (
    <main className="surface-enter mx-auto max-w-[1040px] px-4 pt-4 pb-8 sm:px-6 sm:pt-5 sm:pb-10">
      {/* Top: Typing Stage */}
      <section
        className={`relative rounded-2xl border bg-[var(--bg-card)] p-5 shadow-[var(--card-shadow)] transition-colors duration-150 sm:p-7 ${
          flashError ? 'border-[var(--negative)]' : 'border-[var(--border-hairline)]'
        }`}
      >
        {room.phase === 'countdown' ? (
          <div className="flex min-h-[240px] flex-col items-center justify-center">
            <span className="text-[14px] text-[var(--text-secondary)]">開始まで</span>
            <span className="font-mono-tabular mt-2 text-[72px] font-medium leading-none text-[var(--accent)]">
              {room.countdownSeconds ?? 3}
            </span>
            <span className="mt-4 text-[14px] text-[var(--text-muted)]">
              半角英数入力（IME オフ）で待機してください
            </span>
          </div>
        ) : finishedLocal ? (
          <div className="flex min-h-[240px] flex-col items-center justify-center text-center">
            <span className="text-[22px] font-medium text-[var(--positive)]">
              全問入力完了
            </span>
            <p className="mt-2 text-[15px] text-[var(--text-secondary)]">
              他のプレイヤーの完走を待っています
            </p>
          </div>
        ) : currentPrompt ? (
          <div>
            <div className="flex items-center justify-between text-[13px] text-[var(--text-muted)]">
              <span className="font-mono-tabular">
                問題 {promptIndex + 1} / {totalPrompts}
              </span>
              <span className="font-mono-tabular">経過 {elapsedSec}s</span>
            </div>

            {room.mode === 'ja' ? (
              <div className="mt-4">
                <p className="font-prompt-display break-words text-[28px] font-medium leading-[1.65] text-[var(--text-primary)] sm:text-[34px]">
                  {renderRubyText(currentPrompt.display, currentPrompt.ruby)}
                </p>
                <div className="font-typing mt-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-deepest)] px-5 py-4 text-[24px] leading-relaxed tracking-wide break-all sm:text-[28px]">
                  <span className="text-[var(--text-muted)]">{romajiTyped}</span>
                  {romajiGuide.length > 0 && (
                    <>
                      <span className="border-b-2 border-[var(--accent)] text-[var(--text-primary)]">
                        {romajiGuide[0]}
                      </span>
                      <span className="text-[var(--text-primary)]">
                        {romajiGuide.slice(1)}
                      </span>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div
                className={`font-typing mt-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-deepest)] px-5 py-5 text-[24px] leading-relaxed sm:text-[28px] ${
                  room.mode === 'en' ? '[overflow-wrap:anywhere]' : 'break-all'
                }`}
              >
                <span className="text-[var(--text-muted)]">
                  {currentPrompt.target.slice(0, plainCursor)}
                </span>
                {plainCursor < currentPrompt.target.length && (
                  <>
                    <span className="border-b-2 border-[var(--accent)] text-[var(--text-primary)]">
                      {currentPrompt.target[plainCursor] === ' '
                        ? '\u00a0'
                        : currentPrompt.target[plainCursor]}
                    </span>
                    <span className="text-[var(--text-primary)]">
                      {currentPrompt.target.slice(plainCursor + 1)}
                    </span>
                  </>
                )}
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-4">
              <div className="flex items-center gap-6">
                <div>
                  <span className="block text-[12px] text-[var(--text-muted)]">速度</span>
                  <span className="font-mono-tabular text-[26px] font-medium text-[var(--text-primary)]">
                    {localWpm}
                    <span className="ml-1 text-[13px] text-[var(--text-muted)]">WPM</span>
                  </span>
                </div>
                <div>
                  <span className="block text-[12px] text-[var(--text-muted)]">正確率</span>
                  <span className="font-mono-tabular text-[26px] font-medium text-[var(--text-primary)]">
                    {localAcc}
                    <span className="ml-0.5 text-[13px] text-[var(--text-muted)]">%</span>
                  </span>
                </div>
                <div>
                  <span className="block text-[12px] text-[var(--text-muted)]">ミス</span>
                  <span className="font-mono-tabular text-[26px] font-medium text-[var(--text-primary)]">
                    {mistakes}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="mr-1 text-[12px] text-[var(--text-muted)]">打鍵履歴</span>
                {keyHistory.map((item) => (
                  <span
                    key={item.id}
                    className={`keycap ${item.ok ? 'keycap-hit' : 'keycap-error'}`}
                  >
                    {item.key}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </section>

      {/* Bottom: Progress Track (all players fade out once anyone reaches 50%) */}
      <section className="mt-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-4 shadow-[var(--card-shadow)] sm:p-5">
        <div className="mb-3 flex items-center justify-between text-[12px] text-[var(--text-muted)]">
          <span>
            {progressHidden
              ? '残り半分を切ったため進捗は非表示（結果画面で公開）'
              : 'リアルタイム順位トラック'}
          </span>
          <span className="font-mono-tabular">
            {sortedPlayers.length} / {room.maxPlayers}
          </span>
        </div>

        <div
          className={
            sortedPlayers.length > 4
              ? 'grid grid-cols-1 gap-2.5 md:grid-cols-2'
              : 'space-y-2.5'
          }
        >
          {sortedPlayers.map((p) => {
            const isSelf = p.id === playerId;
            const fadeOut = progressHidden;
            return (
              <div
                key={p.id}
                aria-hidden={fadeOut}
                className={`rounded-xl border bg-[var(--bg-page)] px-3.5 py-2.5 transition-opacity duration-700 ${
                  isSelf
                    ? 'border-[var(--accent-border)]'
                    : 'border-[var(--border-hairline)]'
                } ${fadeOut ? 'pointer-events-none opacity-0 select-none' : 'opacity-100'}`}
              >
                <div className="flex items-center justify-between text-[13px]">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono-tabular text-[12px] text-[var(--text-muted)]">
                      0{p.seat + 1}
                    </span>
                    <span
                      className={
                        isSelf
                          ? 'font-medium text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)]'
                      }
                    >
                      {p.name}
                    </span>
                    {!p.connected && !p.isBot && (
                      <span className="text-[11px] text-[var(--text-muted)]">切断</span>
                    )}
                    {p.rank !== null && (
                      <span className="font-mono-tabular text-[12px] font-medium text-[var(--positive)]">
                        #{p.rank} 完走
                      </span>
                    )}
                  </div>

                  <div className="font-mono-tabular flex items-center gap-4 text-[12px]">
                    <span className="text-[var(--text-primary)]">{p.wpm} WPM</span>
                    <span className="hidden text-[var(--text-muted)] sm:inline">
                      {p.accuracy}%
                    </span>
                    <span className="w-10 text-right text-[var(--text-secondary)]">
                      {p.progress}%
                    </span>
                  </div>
                </div>

                <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--bg-deepest)]">
                  <div
                    className={`h-full rounded-full transition-[width] duration-150 ease-out ${
                      isSelf ? 'bg-[var(--accent)]' : 'bg-[var(--track-other)]'
                    }`}
                    style={{ width: `${p.progress}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
