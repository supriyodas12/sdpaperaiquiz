import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { readJson, STORAGE_KEYS, writeJson } from '@/lib/storage';
import type { AiProvider } from '@/types/quiz';

interface SettingsContextValue {
  aiProvider: AiProvider;
  setAiProvider: (provider: AiProvider) => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [aiProvider, setAiProviderState] = useState<AiProvider>('gemini');

  useEffect(() => {
    readJson<AiProvider>(STORAGE_KEYS.aiProvider, 'gemini').then(setAiProviderState);
  }, []);

  const setAiProvider = (provider: AiProvider) => {
    setAiProviderState(provider);
    writeJson(STORAGE_KEYS.aiProvider, provider);
  };

  const value = useMemo(() => ({ aiProvider, setAiProvider }), [aiProvider]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within a SettingsProvider');
  return ctx;
}
