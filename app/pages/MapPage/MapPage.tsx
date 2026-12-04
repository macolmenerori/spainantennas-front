import React from 'react';
import { Trans, useTranslation } from 'react-i18next';
import type { MetaFunction } from 'react-router';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';

import { AntennaMap } from '@/components/AntennaMap/AntennaMap';
import i18next from '@/i18n';
import { buildMeta, websiteJsonLd } from '@/lib/seo';
import { visuallyHidden } from '@/ui/visuallyHidden';

// Strings come from the i18n instance: Spanish at prerender (the indexed language),
// the active language on client navigation.
export const meta: MetaFunction = () => {
  const description = i18next.t('seo.map.description');

  return [
    ...buildMeta({
      path: '/',
      title: i18next.t('seo.map.title'),
      description,
      imageAlt: i18next.t('seo.ogImageAlt')
    }),
    websiteJsonLd(description)
  ];
};

export default function MapPage(): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <Box sx={{ height: '100%' }}>
      <Typography component="h1" sx={visuallyHidden}>
        {t('map.h1')}
      </Typography>
      {/* The map is client-only; without JavaScript, explain why it is empty. */}
      <noscript>
        <Typography variant="bodyLg" sx={{ color: 'text.primary', p: 6 }}>
          {/* A plain link: without JavaScript there is no client-side routing. */}
          <Trans
            i18nKey="seo.noscript"
            components={{ aboutLink: <Link href="/about" sx={{ color: 'primary.main' }} /> }}
          />
        </Typography>
      </noscript>
      <AntennaMap />
    </Box>
  );
}
