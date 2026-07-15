import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { readJson, STORAGE_KEYS, writeJson } from '@/lib/storage';

export type ThemeMode = 'dark' | 'light' | 'system';

interface ThemeContextValue {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  isLoaded: boolean;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>('dark');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    readJson<ThemeMode>(STORAGE_KEYS.themeMode, 'dark').then((saved) => {
      setModeState(saved);
      setIsLoaded(true);
    });
  }, []);

  const setMode = (next: ThemeMode) => {
    setModeState(next);
    writeJson(STORAGE_KEYS.themeMode, next);
  };

  const value = useMemo(() => ({ mode, setMode, isLoaded }), [mode, isLoaded]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
}
