import React, { useEffect, useState } from 'react';

import { ThemeSwitch } from '@macolmenerori/component-library/theme-switch';
import Box from '@mui/material/Box';

import { useThemeMode } from '@/ui/ThemeModeProvider';

/**
 * Light/dark switch from the component library, bound to the app theme mode.
 *
 * The prerendered HTML always starts dark and the stored mode is applied after mount, so
 * transitions stay off until then: the switch jumps to the stored state instead of sliding
 * on every page load. User clicks still animate.
 */
export function ThemeToggle(): React.JSX.Element {
  const { mode, setMode } = useThemeMode();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Child effects run before the provider's, which applies the stored mode. Wait two
    // frames so that update has painted before transitions are turned back on.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setReady(true));
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <Box
      sx={{
        display: 'inline-flex',
        ...(!ready && {
          '& *, & *::before, & *::after': { transition: 'none !important' }
        })
      }}
    >
      <ThemeSwitch
        enableDarkMode={mode === 'dark'}
        setEnableDarkMode={(dark) => setMode(dark ? 'dark' : 'light')}
        size="small"
      />
    </Box>
  );
}
