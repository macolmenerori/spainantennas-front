import React from 'react';
import { useTranslation } from 'react-i18next';
import type { MetaFunction } from 'react-router';
import { Link } from 'react-router';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import i18next from '@/i18n';

// Not indexable: no canonical and no social tags.
export const meta: MetaFunction = () => [
  { title: i18next.t('seo.notFound.title') },
  { name: 'description', content: i18next.t('seo.notFound.description') },
  { name: 'robots', content: 'noindex' }
];

/** Catch-all route for unknown URLs (DESIGN.md §6.14). */
export default function NotFoundPage(): React.JSX.Element {
  const { t } = useTranslation();
  const theme = useTheme();

  return (
    <Box
      sx={{
        minHeight: '100%',
        bgcolor: 'background.default',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        px: 6,
        py: 12
      }}
    >
      <Typography variant="displayLg" component="h1" sx={{ color: 'text.primary', mb: 4 }}>
        {t('notFound.title')}
      </Typography>
      <Typography variant="bodyLg" sx={{ color: 'text.secondary', mb: 8 }}>
        {t('notFound.body')}
      </Typography>
      <Button
        component={Link}
        to="/"
        variant="outlined"
        sx={{
          ...theme.typography.label,
          color: 'primary.main',
          borderColor: 'divider',
          borderRadius: `${theme.sa.radii.md}px`,
          px: 4
        }}
      >
        {t('notFound.backToMap')}
      </Button>
    </Box>
  );
}
