import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { APP_CONFIG } from '@/config/appConfig';
import type { ThemeMode } from '@/types/theme';
import { ThemeContext } from './themeContextInstance';

function resolveInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';

  try {
    const saved = window.localStorage.getItem(APP_CONFIG.storageKeys.theme);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Continuar con preferencia del sistema
  }

  if (typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  return 'light';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(resolveInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.dataset.theme = theme;
    try {
      window.localStorage.setItem(APP_CONFIG.storageKeys.theme, theme);
    } catch {
      // Ignorar si almacenamiento está bloqueado
    }
  }, [theme]);

  const setTheme = useCallback((nextTheme: ThemeMode) => {
    setThemeState(nextTheme);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((current) => (current === 'dark' ? 'light' : 'dark'));
  }, []);

  const value = useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, setTheme, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
