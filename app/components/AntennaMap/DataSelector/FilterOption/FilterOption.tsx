import React from 'react';

import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

interface FilterOptionProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Color of the dot shown at the end of the row. No dot when missing. */
  dotColor?: string;
}

/**
 * One row of the filter card (DESIGN.md §6.6): a custom-drawn native checkbox (§6.7), the
 * label and an optional color dot that fades while unchecked.
 */
export function FilterOption({
  label,
  checked,
  onChange,
  dotColor
}: FilterOptionProps): React.JSX.Element {
  const theme = useTheme();
  const transition = (property: string): string =>
    `${property} ${theme.sa.motion.fast}ms ${theme.sa.motion.easing}`;

  return (
    <Box
      component="label"
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 3,
        // 44px touch target on phones; DESIGN.md §6.6 row height on desktop.
        minHeight: { xs: 44, md: 36 },
        cursor: 'pointer'
      }}
    >
      {/* DESIGN.md §6.7: custom-drawn native checkbox. */}
      <Box
        component="input"
        type="checkbox"
        checked={checked}
        onChange={(event: React.ChangeEvent<HTMLInputElement>) => onChange(event.target.checked)}
        sx={{
          appearance: 'none',
          flex: 'none',
          width: 16,
          height: 16,
          m: 0,
          border: `1.5px solid ${theme.sa.colors.checkBorder}`,
          borderRadius: `${theme.sa.radii.sm}px`,
          bgcolor: 'transparent',
          display: 'grid',
          placeContent: 'center',
          cursor: 'pointer',
          transition: `${transition('background-color')}, ${transition('border-color')}`,
          '&:checked': { bgcolor: 'primary.main', borderColor: 'primary.main' },
          '&:checked::after': {
            content: '""',
            width: 8,
            height: 4,
            borderLeft: `2px solid ${theme.palette.primary.contrastText}`,
            borderBottom: `2px solid ${theme.palette.primary.contrastText}`,
            transform: 'translateY(-1px) rotate(-45deg)'
          }
        }}
      />
      <Typography variant="label" sx={{ flex: 1, color: 'text.primary' }}>
        {label}
      </Typography>
      {dotColor !== undefined && (
        <Box
          aria-hidden
          sx={{
            flex: 'none',
            width: 8,
            height: 8,
            borderRadius: '50%',
            bgcolor: dotColor,
            opacity: checked ? 1 : 0.35,
            transition: transition('opacity')
          }}
        />
      )}
    </Box>
  );
}
