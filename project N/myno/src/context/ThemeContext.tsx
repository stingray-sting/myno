import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { AppSettings } from '../types';
import { DEFAULT_SETTINGS } from '../types';
import { loadSettings, saveSettings } from '../services/storage';

interface ThemeContextValue {
  settings: AppSettings;
  toggleTheme: () => void;
  updateSettings: (partial: Partial<AppSettings>) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings() ?? DEFAULT_SETTINGS);

  useEffect(() => {
    saveSettings(settings);
    const root = document.documentElement;
    root.classList.toggle('dark', settings.theme === 'dark');
    root.style.setProperty('--color-gold', settings.accentColor);
    root.classList.toggle('motion-reduce-app', !settings.animationsEnabled);
  }, [settings]);

  const toggleTheme = () =>
    setSettings((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }));

  const updateSettings = (partial: Partial<AppSettings>) =>
    setSettings((s) => ({ ...s, ...partial }));

  return (
    <ThemeContext.Provider value={{ settings, toggleTheme, updateSettings }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
