import React from 'react';

import { act, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { createAppTheme } from '@/ui/theme';
import { ThemeModeProvider, useThemeMode } from '@/ui/ThemeModeProvider';

const THEME_KEY = 'spainantennas:theme';

function wrapper({ children }: { children: React.ReactNode }): React.JSX.Element {
  return <ThemeModeProvider>{children}</ThemeModeProvider>;
}

describe('ThemeModeProvider', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('defaults to dark mode when no persisted value', () => {
    const { result } = renderHook(() => useThemeMode(), { wrapper });
    expect(result.current.mode).toBe('dark');
  });

  it('reads persisted mode from localStorage on mount', async () => {
    localStorage.setItem(THEME_KEY, 'light');

    const { result } = renderHook(() => useThemeMode(), { wrapper });

    // The effect runs after mount — wait for it.
    await act(async () => {});

    expect(result.current.mode).toBe('light');
  });

  it('does not persist the default mode', async () => {
    renderHook(() => useThemeMode(), { wrapper });
    await act(async () => {});

    expect(localStorage.getItem(THEME_KEY)).toBeNull();
  });

  it('toggleMode switches dark → light → dark', () => {
    const { result } = renderHook(() => useThemeMode(), { wrapper });

    expect(result.current.mode).toBe('dark');

    act(() => {
      result.current.toggleMode();
    });
    expect(result.current.mode).toBe('light');

    act(() => {
      result.current.toggleMode();
    });
    expect(result.current.mode).toBe('dark');
  });

  it('setMode persists choice to localStorage', async () => {
    const { result } = renderHook(() => useThemeMode(), { wrapper });

    act(() => {
      result.current.setMode('light');
    });

    await act(async () => {});

    expect(localStorage.getItem(THEME_KEY)).toBe('light');
  });

  it('renders a theme-color meta in <head> that follows the mode', () => {
    const { result } = renderHook(() => useThemeMode(), { wrapper });

    const metas = document.head.querySelectorAll('meta[name="theme-color"]');
    expect(metas).toHaveLength(1);
    expect(metas[0]).toHaveAttribute('content', createAppTheme('dark').palette.background.paper);

    act(() => {
      result.current.setMode('light');
    });
    expect(document.head.querySelector('meta[name="theme-color"]')).toHaveAttribute(
      'content',
      createAppTheme('light').palette.background.paper
    );
  });

  it('renders children', () => {
    render(
      <ThemeModeProvider>
        <span>hello</span>
      </ThemeModeProvider>
    );
    expect(screen.getByText('hello')).toBeInTheDocument();
  });

  it('useThemeMode throws outside provider', () => {
    // Suppress the React error boundary console noise.
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => renderHook(() => useThemeMode())).toThrow(
      'useThemeMode must be used within a ThemeModeProvider'
    );
    consoleSpy.mockRestore();
  });
});
