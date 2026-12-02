import React from 'react';
import { useTranslation } from 'react-i18next';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

interface MapErrorCardProps {
  /** What failed, e.g. the map itself or its data. */
  message: string;
  onRetry: () => void;
}

/** Centered card shown when the map or its data fails to load, with a retry action. */
export function MapErrorCard({ message, onRetry }: MapErrorCardProps): React.JSX.Element {
  const { t } = useTranslation();
  const theme = useTheme();

  return (
    <Box
      role="alert"
      sx={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: theme.sa.z.float,
        width: 'max-content',
        maxWidth: 'calc(100% - 32px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 3,
        px: 6,
        py: 5,
        bgcolor: 'background.paper',
        borderRadius: `${theme.sa.radii.md}px`,
        boxShadow: theme.sa.shadowFloat,
        textAlign: 'center'
      }}
    >
      <Typography variant="body" sx={{ color: 'text.primary' }}>
        {message}
      </Typography>
      <Button
        variant="outlined"
        onClick={onRetry}
        sx={{
          ...theme.typography.label,
          color: 'primary.main',
          borderColor: 'divider',
          borderRadius: `${theme.sa.radii.md}px`,
          px: 4
        }}
      >
        {t('map.retry')}
      </Button>
    </Box>
  );
}
