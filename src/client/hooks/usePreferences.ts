import { useCallback, useEffect, useState } from 'react';

export type ThemeMode = 'dark' | 'light';
export type FontId =
  | 'mplus-code'
  | 'biz-ud'
  | 'zen-kaku'
  | 'mplus-rounded'
  | 'noto-serif'
  | 'dotgothic';

export interface SoundSetting {
  on: boolean;
  /** 0-100 */
  volume: number;
}

export type SoundChannel = 'bgm' | 'sfx';

export interface UserPreferences {
  theme: ThemeMode;
  fontId: FontId;
  highlightNextKey: boolean;
  bgm: SoundSetting;
  sfx: SoundSetting;
}

export const FONT_OPTIONS: Array<{ id: FontId; label: string }> = [
  { id: 'mplus-code', label: '等幅' },
  { id: 'biz-ud', label: 'UDゴシック' },
  { id: 'zen-kaku', label: '角ゴシック' },
  { id: 'mplus-rounded', label: '丸ゴシック' },
  { id: 'noto-serif', label: '明朝' },
  { id: 'dotgothic', label: 'ドット' }
];

const STORAGE_KEY = 'keyrace_prefs_v1';

const DEFAULT_SOUND: SoundSetting = { on: true, volume: 50 };

const DEFAULT_PREFS: UserPreferences = {
  theme: 'dark',
  fontId: 'mplus-code',
  highlightNextKey: false,
  bgm: DEFAULT_SOUND,
  sfx: DEFAULT_SOUND
};

function parseSound(raw: Partial<SoundSetting> | undefined): SoundSetting {
  const volume = raw?.volume;
  return {
    on: raw?.on !== false,
    volume:
      typeof volume === 'number' ? Math.min(100, Math.max(0, volume)) : DEFAULT_SOUND.volume
  };
}

function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    const theme: ThemeMode = parsed.theme === 'light' ? 'light' : 'dark';
    const validFontIds = new Set<FontId>(FONT_OPTIONS.map((f) => f.id));
    const fontId: FontId =
      parsed.fontId && validFontIds.has(parsed.fontId) ? parsed.fontId : 'mplus-code';
    return {
      theme,
      fontId,
      highlightNextKey: parsed.highlightNextKey === true,
      bgm: parseSound(parsed.bgm),
      sfx: parseSound(parsed.sfx)
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function usePreferences() {
  const [prefs, setPrefs] = useState<UserPreferences>(loadPreferences);

  useEffect(() => {
    document.documentElement.dataset.theme = prefs.theme;
    document.documentElement.dataset.font = prefs.fontId;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors
    }
  }, [prefs]);

  const toggleTheme = useCallback(() => {
    setPrefs((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark'
    }));
  }, []);

  const setFontId = useCallback((fontId: FontId) => {
    setPrefs((prev) => ({ ...prev, fontId }));
  }, []);

  const toggleHighlightNextKey = useCallback(() => {
    setPrefs((prev) => ({ ...prev, highlightNextKey: !prev.highlightNextKey }));
  }, []);

  const setSound = useCallback((channel: SoundChannel, patch: Partial<SoundSetting>) => {
    setPrefs((prev) => ({ ...prev, [channel]: { ...prev[channel], ...patch } }));
  }, []);

  return {
    prefs,
    toggleTheme,
    setFontId,
    toggleHighlightNextKey,
    setSound
  };
}
