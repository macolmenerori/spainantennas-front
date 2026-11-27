import React from 'react';
import { useTranslation } from 'react-i18next';

import { useTheme } from '@mui/material/styles';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

import { type Language, LANGUAGES, setLanguage } from '@/i18n';

interface LanguageSelectorProps {
  /** Id of a visible label for the group. Without it, the group gets an aria-label. */
  labelledBy?: string;
}

/** ES | EN segmented control (DESIGN.md §6.5). Persists the choice via `setLanguage`. */
export function LanguageSelector({ labelledBy }: LanguageSelectorProps): React.JSX.Element {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const current = LANGUAGES.find((lng) => lng === i18n.resolvedLanguage) ?? 'es';

  function handleChange(_event: React.MouseEvent<HTMLElement>, value: Language | null): void {
    // Exclusive groups report null when the active segment is clicked again: keep it.
    if (value === null || value === current) return;
    void setLanguage(value);
  }

  return (
    <ToggleButtonGroup
      exclusive
      value={current}
      onChange={handleChange}
      aria-label={labelledBy ? undefined : t('language')}
      aria-labelledby={labelledBy}
      sx={{
        border: 1,
        borderColor: 'divider',
        borderRadius: `${theme.sa.radii.md}px`,
        p: '2px',
        '& .MuiToggleButtonGroup-grouped': {
          ...theme.typography.control,
          minWidth: 40,
          height: 32,
          px: '10px',
          m: 0,
          border: 0,
          borderRadius: `${theme.sa.radii.sm}px`,
          color: 'text.secondary',
          bgcolor: 'transparent',
          '&.Mui-selected, &.Mui-selected:hover': {
            fontWeight: 600,
            color: 'primary.main',
            bgcolor: theme.sa.colors.surface2
          }
        }
      }}
    >
      {LANGUAGES.map((lng) => (
        <ToggleButton key={lng} value={lng} disableRipple>
          {lng}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
