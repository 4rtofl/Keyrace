import { useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { Header } from './components/Header.tsx';
import { LandingView } from './components/LandingView.tsx';
import { LobbyView } from './components/LobbyView.tsx';
import { RaceView } from './components/RaceView.tsx';
import { ResultView } from './components/ResultView.tsx';
import { StartScreen } from './components/StartScreen.tsx';
import { playSfx, setSoundLevels, setTrack } from './audio.ts';
import { useGameSocket } from './hooks/useGameSocket.ts';
import { usePreferences } from './hooks/usePreferences.ts';

export function App() {
  const {
    connectionState,
    playerId,
    room,
    error,
    clearError,
    createRoom,
    joinRoom,
    quickMatch,
    toggleReady,
    setMode,
    addBot,
    removeBot,
    startRace,
    rematch,
    leaveRoom,
    sendProgress
  } = useGameSocket();

  const { prefs, toggleTheme, setFontId, toggleHighlightNextKey, setSound } = usePreferences();
  const wasInRoomRef = useRef(false);
  // Only the music needs this, so it is skipped when the music is off.
  const [started, setStarted] = useState(() => !prefs.bgm.on);

  const initialRoomCode = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return (params.get('room') ?? '').toUpperCase().slice(0, 4);
  }, []);

  useEffect(() => setSoundLevels(prefs.bgm, prefs.sfx), [prefs.bgm, prefs.sfx]);

  // Sounds here follow only the room's phase: nothing may hint at how the others are doing.
  const phase = room?.phase;
  const countdownSeconds = room?.countdownSeconds;
  useEffect(() => {
    if (phase === 'finished') setTrack(null);
    else setTrack(phase === 'countdown' || phase === 'racing' ? 'race' : 'menu');
  }, [phase]);
  useEffect(() => {
    if (phase === 'countdown') playSfx('countdown');
    else if (phase === 'racing') playSfx('start');
    else if (phase === 'finished') playSfx('result');
  }, [phase, countdownSeconds]);

  // Warn before closing or navigating away from the browser tab while in a room
  useEffect(() => {
    if (!room) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [room]);

  // Keep browser URL synced with current room code (/?room=XXXX) for easy inviting
  useEffect(() => {
    if (room) {
      wasInRoomRef.current = true;
      const target = `/?room=${room.code}`;
      if (window.location.pathname + window.location.search !== target) {
        window.history.replaceState(null, '', target);
      }
    } else if (wasInRoomRef.current) {
      wasInRoomRef.current = false;
      window.history.replaceState(null, '', '/');
    }
  }, [room]);

  if (!started) return <StartScreen onStart={() => setStarted(true)} />;

  return (
    <div className="min-h-screen">
      <Header
        room={room}
        prefs={prefs}
        onToggleTheme={toggleTheme}
        onChangeFont={setFontId}
        onToggleHighlight={toggleHighlightNextKey}
        onChangeSound={setSound}
        onLeaveRoom={leaveRoom}
      />

      {!room || !playerId ? (
        <LandingView
          initialRoomCode={initialRoomCode}
          isConnected={connectionState === 'open'}
          onCreateRoom={createRoom}
          onJoinRoom={joinRoom}
          onQuickMatch={quickMatch}
        />
      ) : room.phase === 'lobby' ? (
        <LobbyView
          room={room}
          playerId={playerId}
          onToggleReady={toggleReady}
          onSetMode={setMode}
          onAddBot={addBot}
          onRemoveBot={removeBot}
          onStartRace={startRace}
        />
      ) : room.phase === 'countdown' || room.phase === 'racing' ? (
        <RaceView
          room={room}
          playerId={playerId}
          highlightNextKey={prefs.highlightNextKey}
          onSendProgress={sendProgress}
        />
      ) : (
        <ResultView
          room={room}
          playerId={playerId}
          onRematch={rematch}
        />
      )}

      {error && (
        <div
          role="alert"
          className="pop-in fixed inset-x-0 bottom-6 z-50 mx-auto flex w-fit max-w-[calc(100%-32px)] items-center gap-4 rounded-full border-[3px] border-[var(--line)] bg-[var(--red)] py-2 pr-2 pl-6 text-[var(--ink)] shadow-[0_6px_0_var(--line)]"
        >
          <span className="font-pop text-[15px]">{error.message}</span>
          <button
            type="button"
            onClick={clearError}
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border-[3px] border-[var(--line)] bg-white"
            aria-label="閉じる"
          >
            <X className="h-4 w-4" strokeWidth={3.5} />
          </button>
        </div>
      )}
    </div>
  );
}
