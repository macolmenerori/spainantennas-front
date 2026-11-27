import React from 'react';
import { useTranslation } from 'react-i18next';

import Typography from '@mui/material/Typography';

// TODO: replace with the ES|EN segmented language selector (DESIGN.md §6.5).
/** Placeholder for the language selector slot. */
export function LanguageSelectorStub(): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <Typography variant="control" sx={{ color: 'text.secondary' }}>
      {t('language')}
    </Typography>
  );
}
