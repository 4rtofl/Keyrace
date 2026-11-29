import { useEffect, useMemo, useRef } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { Header } from './components/Header.tsx';
import { LandingView } from './components/LandingView.tsx';
import { LobbyView } from './components/LobbyView.tsx';
import { RaceView } from './components/RaceView.tsx';
import { ResultView } from './components/ResultView.tsx';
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
    setBotCount,
    addBot,
    removeBot,
    startRace,
    rematch,
    leaveRoom,
    sendProgress
  } = useGameSocket();

  const { prefs, toggleTheme, setFontId } = usePreferences();
  const wasInRoomRef = useRef(false);

  const initialRoomCode = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return (params.get('room') ?? '').toUpperCase().slice(0, 4);
  }, []);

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

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)]">
      <Header
        room={room}
        prefs={prefs}
        onToggleTheme={toggleTheme}
        onChangeFont={setFontId}
        onLeaveRoom={leaveRoom}
      />

      {error && (
        <div className="mx-auto mt-4 max-w-[960px] px-4 sm:px-6">
          <div className="flex items-center justify-between rounded-xl border border-[var(--error-border)] bg-[var(--bg-card)] px-4 py-3 text-[13px] text-[var(--error-text)]">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 text-[var(--negative)]" strokeWidth={1.5} />
              <span>{error.message}</span>
            </div>
            <button
              type="button"
              onClick={clearError}
              className="text-[var(--text-secondary)] transition-colors duration-150 hover:text-[var(--text-primary)]"
              aria-label="閉じる"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      )}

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
          onSetBotCount={setBotCount}
          onAddBot={addBot}
          onRemoveBot={removeBot}
          onStartRace={startRace}
        />
      ) : room.phase === 'countdown' || room.phase === 'racing' ? (
        <RaceView
          room={room}
          playerId={playerId}
          onSendProgress={sendProgress}
        />
      ) : (
        <ResultView
          room={room}
          playerId={playerId}
          onRematch={rematch}
        />
      )}
    </div>
  );
}
