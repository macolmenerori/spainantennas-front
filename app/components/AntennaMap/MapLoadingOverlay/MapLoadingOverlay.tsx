import React from 'react';

import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { useTheme } from '@mui/material/styles';

interface MapLoadingOverlayProps {
  /** Accessible name of the spinner. */
  label: string;
}

/**
 * Covers the map while it or its data loads (DESIGN.md §6.13): a light blur and a
 * centered spinner. It catches pointer events so the map cannot be used meanwhile; the
 * parent also marks the map `inert` to block the keyboard. Floating cards sit above it.
 */
export function MapLoadingOverlay({ label }: MapLoadingOverlayProps): React.JSX.Element {
  const theme = useTheme();

  return (
    <Box
      sx={{
        position: 'absolute',
        inset: 0,
        // Above the map (and its markers), below the floating cards.
        zIndex: theme.sa.z.markers,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backdropFilter: 'blur(2px)',
        WebkitBackdropFilter: 'blur(2px)',
        cursor: 'progress'
      }}
    >
      <CircularProgress aria-label={label} />
    </Box>
  );
}
