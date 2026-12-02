import React from 'react';
import { useTranslation } from 'react-i18next';

import Box from '@mui/material/Box';
import { alpha, useTheme } from '@mui/material/styles';

import type { PlacementStatus } from '@/lib/types';

interface StatusBadgeProps {
  status: PlacementStatus;
}

/**
 * Placement status as a tinted badge: the status color at low alpha behind text in the
 * full color (green active, red inactive, gray unknown). Text contrast is AA in both modes.
 */
export function StatusBadge({ status }: StatusBadgeProps): React.JSX.Element {
  const { t } = useTranslation();
  const theme = useTheme();
  const color = theme.sa.status[status];

  return (
    <Box
      component="span"
      sx={{
        display: 'inline-block',
        px: 2,
        py: '3px',
        fontFamily: theme.typography.fontFamily,
        fontSize: 11,
        fontWeight: 600,
        lineHeight: 1.2,
        letterSpacing: '0.16em',
        textTransform: 'uppercase',
        color,
        bgcolor: alpha(color, 0.14),
        borderRadius: `${theme.sa.radii.md}px`
      }}
    >
      {t(`details.status.${status}`)}
    </Box>
  );
}
