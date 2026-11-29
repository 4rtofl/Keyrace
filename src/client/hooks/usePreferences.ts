import { useCallback, useEffect, useState } from 'react';

export type ThemeMode = 'dark' | 'light';
export type FontId =
  | 'mplus-code'
  | 'biz-ud'
  | 'zen-kaku'
  | 'mplus-rounded'
  | 'noto-serif'
  | 'dotgothic';

export interface UserPreferences {
  theme: ThemeMode;
  fontId: FontId;
}

export const FONT_OPTIONS: Array<{ id: FontId; label: string }> = [
  { id: 'mplus-code', label: 'M PLUS 1 Code（等幅）' },
  { id: 'biz-ud', label: 'BIZ UDGothic（UDゴシック）' },
  { id: 'zen-kaku', label: 'Zen Kaku Gothic New' },
  { id: 'mplus-rounded', label: 'M PLUS Rounded 1c（丸ゴシック）' },
  { id: 'noto-serif', label: 'Noto Serif JP（明朝）' },
  { id: 'dotgothic', label: 'DotGothic16（ドット）' }
];

const STORAGE_KEY = 'keyrace_prefs_v1';

const DEFAULT_PREFS: UserPreferences = {
  theme: 'dark',
  fontId: 'mplus-code'
};

function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    const theme: ThemeMode = parsed.theme === 'light' ? 'light' : 'dark';
    const validFontIds = new Set<FontId>(FONT_OPTIONS.map((f) => f.id));
    const fontId: FontId =
      parsed.fontId && validFontIds.has(parsed.fontId) ? parsed.fontId : 'mplus-code';
    return { theme, fontId };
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

  return {
    prefs,
    toggleTheme,
    setFontId
  };
}
