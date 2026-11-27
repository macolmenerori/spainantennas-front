import React from 'react';
import { useTranslation } from 'react-i18next';

import Typography from '@mui/material/Typography';

// TODO: replace with the ThemeSwitch from @macolmenerori/component-library (DESIGN.md §6.4).
/** Placeholder for the theme switch slot. */
export function ThemeSwitchStub(): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <Typography variant="control" sx={{ color: 'text.secondary' }}>
      {t('theme.toggle')}
    </Typography>
  );
}
