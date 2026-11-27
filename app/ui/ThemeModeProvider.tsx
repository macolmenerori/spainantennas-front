import React, { createContext, use, useEffect, useMemo, useState } from 'react';

import CssBaseline from '@mui/material/CssBaseline';
import GlobalStyles from '@mui/material/GlobalStyles';
import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';

import { createAppTheme, type ThemeMode } from '@/ui/theme';

const THEME_KEY = 'spainantennas:theme';

interface ThemeModeContextValue {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
}

const ThemeModeContext = createContext<ThemeModeContextValue | undefined>(undefined);

function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark';
}

export function ThemeModeProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  // SSR-safe default: dark for first-time users. The persisted choice is read
  // from localStorage after mount (the prerender cannot read it).
  const [mode, setMode] = useState<ThemeMode>('dark');

  useEffect(() => {
    const stored = window.localStorage.getItem(THEME_KEY);
    if (isThemeMode(stored)) {
      // Persisted choice is only readable on the client; sync it after mount.
      // eslint-disable-next-line react-hooks/set-state-in-effect, @eslint-react/set-state-in-effect
      setMode(stored);
    }
  }, []);

  const value = useMemo<ThemeModeContextValue>(() => {
    // Persist explicit choices only. A `[mode]` write effect also stores the initial 'dark'
    // on mount, which in dev (StrictMode re-runs effects) overwrote the stored choice.
    function persistMode(next: ThemeMode): void {
      window.localStorage.setItem(THEME_KEY, next);
      setMode(next);
    }

    return {
      mode,
      setMode: persistMode,
      toggleMode: () => persistMode(mode === 'dark' ? 'light' : 'dark')
    };
  }, [mode]);

  const theme = useMemo(() => createAppTheme(mode), [mode]);
  const { theme: duration, easing } = theme.sa.motion;

  return (
    <ThemeModeContext value={value}>
      {/* Browser chrome color matches the navbar surface; React 19 hoists it into <head>. */}
      <meta name="theme-color" content={theme.palette.background.paper} />
      <MuiThemeProvider theme={theme}>
        <CssBaseline enableColorScheme />
        <GlobalStyles
          styles={{
            'html, body': { height: '100%', margin: 0 },
            // DESIGN.md §4.4: theme cross-fade on background + color.
            body: {
              transition: `background-color ${duration}ms ${easing}, color ${duration}ms ${easing}`
            },
            // DESIGN.md §9: visible accent focus ring.
            ':focus-visible': {
              outline: `2px solid ${theme.palette.primary.main}`,
              outlineOffset: 2
            },
            '@media (prefers-reduced-motion: reduce)': {
              '*, *::before, *::after': {
                transitionDuration: '0.01ms !important',
                animationDuration: '0.01ms !important'
              }
            }
          }}
        />
        {children}
      </MuiThemeProvider>
    </ThemeModeContext>
  );
}

/**
 * Access the active theme mode and switching controls. Throws if used outside
 * `ThemeModeProvider`.
 */
export function useThemeMode(): ThemeModeContextValue {
  const ctx = use(ThemeModeContext);
  if (ctx === undefined) {
    throw new Error('useThemeMode must be used within a ThemeModeProvider');
  }
  return ctx;
}
