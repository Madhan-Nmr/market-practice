import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Colors, { ThemeColors } from '@/constants/colors';

export type ThemeMode = 'dark' | 'light';
export type LayoutMode = 'grid' | 'list';

interface SettingsContextValue {
  theme: ThemeMode;
  layout: LayoutMode;
  colors: ThemeColors;
  isDark: boolean;
  setTheme: (t: ThemeMode) => void;
  setLayout: (l: LayoutMode) => void;
}

const KEYS = {
  THEME: 'stockguru_theme',
  LAYOUT: 'stockguru_layout',
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>('dark');
  const [layout, setLayoutState] = useState<LayoutMode>('grid');

  useEffect(() => {
    (async () => {
      const [savedTheme, savedLayout] = await Promise.all([
        AsyncStorage.getItem(KEYS.THEME),
        AsyncStorage.getItem(KEYS.LAYOUT),
      ]);
      if (savedTheme === 'light' || savedTheme === 'dark') setThemeState(savedTheme);
      if (savedLayout === 'grid' || savedLayout === 'list') setLayoutState(savedLayout);
    })();
  }, []);

  const setTheme = (t: ThemeMode) => {
    setThemeState(t);
    AsyncStorage.setItem(KEYS.THEME, t);
  };

  const setLayout = (l: LayoutMode) => {
    setLayoutState(l);
    AsyncStorage.setItem(KEYS.LAYOUT, l);
  };

  const value = useMemo(() => ({
    theme,
    layout,
    colors: Colors[theme],
    isDark: theme === 'dark',
    setTheme,
    setLayout,
  }), [theme, layout]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}
