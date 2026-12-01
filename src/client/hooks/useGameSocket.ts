import { useCallback, useEffect, useRef, useState } from 'react';
import type { ClientMessage, GameMode, RoomSnapshot, ServerMessage } from '../../shared/types.ts';

export type ConnectionState = 'connecting' | 'open' | 'closed';

export interface ErrorNotice {
  code: string;
  message: string;
}

export function useGameSocket() {
  const [connectionState, setConnectionState] = useState<ConnectionState>('connecting');
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [room, setRoom] = useState<RoomSnapshot | null>(null);
  const [error, setError] = useState<ErrorNotice | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const backoffRef = useRef(500);
  const inRoomRef = useRef(false);
  const leavingRef = useRef(false);
  const disposedRef = useRef(false);

  const connect = useCallback(() => {
    if (disposedRef.current) return;
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) return;

    setConnectionState('connecting');
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${proto}//${window.location.host}/ws`);
    wsRef.current = ws;

    ws.onopen = () => {
      backoffRef.current = 500;
      // A reply lost with the old connection will never arrive.
      leavingRef.current = false;
      setConnectionState('open');
    };

    ws.onmessage = (event) => {
      let msg: ServerMessage;
      try {
        msg = JSON.parse(event.data as string) as ServerMessage;
      } catch {
        return;
      }

      switch (msg.type) {
        case 'welcome':
          setPlayerId(msg.playerId);
          break;
        case 'room_state':
        case 'countdown_tick':
        case 'race_started':
        case 'race_finished':
          // Sent before the server handled our leave; showing it would put us back in.
          if (leavingRef.current) break;
          inRoomRef.current = true;
          setRoom(msg.room);
          break;
        case 'left_room':
          leavingRef.current = false;
          break;
        case 'error':
          setError({ code: msg.code, message: msg.message });
          break;
      }
    };

    ws.onclose = () => {
      setConnectionState('closed');
      if (disposedRef.current) return;
      // The server removes a player on disconnect and a reconnect gets a new id,
      // so the room on screen can no longer be used.
      if (inRoomRef.current) {
        inRoomRef.current = false;
        setRoom(null);
        setError({ code: 'CONNECTION_LOST', message: '接続が切れたので退出しました' });
      }
      const delay = backoffRef.current;
      backoffRef.current = Math.min(8000, delay * 2);
      reconnectTimerRef.current = window.setTimeout(connect, delay);
    };

    ws.onerror = () => {
      ws.close();
    };
  }, []);

  useEffect(() => {
    disposedRef.current = false;
    connect();
    return () => {
      disposedRef.current = true;
      if (reconnectTimerRef.current !== null) {
        window.clearTimeout(reconnectTimerRef.current);
      }
      wsRef.current?.close();
    };
  }, [connect]);

  useEffect(() => {
    if (!error) return;
    const timer = window.setTimeout(() => setError(null), 4000);
    return () => window.clearTimeout(timer);
  }, [error]);

  const send = useCallback((msg: ClientMessage) => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      setError({ code: 'DISCONNECTED', message: 'サーバーと再接続中です' });
      return;
    }
    ws.send(JSON.stringify(msg));
  }, []);

  const createRoom = useCallback(
    (name: string, mode: GameMode, maxPlayers?: number) =>
      send({ type: 'create_room', name, mode, maxPlayers }),
    [send]
  );
  const joinRoom = useCallback(
    (code: string, name: string) => send({ type: 'join_room', code, name }),
    [send]
  );
  const quickMatch = useCallback(
    (name: string, mode: GameMode) => send({ type: 'quick_match', name, mode }),
    [send]
  );
  const toggleReady = useCallback(() => send({ type: 'toggle_ready' }), [send]);
  const setMode = useCallback((mode: GameMode) => send({ type: 'set_mode', mode }), [send]);
  const setMaxPlayers = useCallback(
    (maxPlayers: number) => send({ type: 'set_max_players', maxPlayers }),
    [send]
  );
  const setBotCount = useCallback(
    (count: number) => send({ type: 'set_bot_count', count }),
    [send]
  );
  const addBot = useCallback(() => send({ type: 'add_bot' }), [send]);
  const removeBot = useCallback(
    (botId: string) => send({ type: 'remove_bot', playerId: botId }),
    [send]
  );
  const startRace = useCallback(() => send({ type: 'start_race' }), [send]);
  const rematch = useCallback(() => send({ type: 'rematch' }), [send]);
  const leaveRoom = useCallback(() => {
    send({ type: 'leave_room' });
    leavingRef.current = true;
    inRoomRef.current = false;
    setRoom(null);
  }, [send]);

  const sendProgress = useCallback(
    (payload: {
      progress: number;
      promptIndex: number;
      wpm: number;
      accuracy: number;
      correctChars: number;
      mistakes: number;
    }) => send({ type: 'progress_update', ...payload }),
    [send]
  );

  return {
    connectionState,
    playerId,
    room,
    error,
    clearError: () => setError(null),
    createRoom,
    joinRoom,
    quickMatch,
    toggleReady,
    setMode,
    setMaxPlayers,
    setBotCount,
    addBot,
    removeBot,
    startRace,
    rematch,
    leaveRoom,
    sendProgress
  };
}
