import React from 'react';
import { useTranslation } from 'react-i18next';
import type { MetaFunction } from 'react-router';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { AntennaMap } from '@/components/AntennaMap/AntennaMap';

// TODO: replace hard-coded strings with i18n keys and buildMeta once i18n and seo.ts exist.
export const meta: MetaFunction = () => [{ title: 'Map – SpainAntennas' }];

export default function MapPage(): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <Box sx={{ height: '100%' }}>
      <Typography
        component="h1"
        sx={{
          border: 0,
          clip: 'rect(0 0 0 0)',
          height: '1px',
          margin: '-1px',
          overflow: 'hidden',
          padding: 0,
          position: 'absolute',
          whiteSpace: 'nowrap',
          width: '1px'
        }}
      >
        {t('map.h1')}
      </Typography>
      <AntennaMap />
    </Box>
  );
}
