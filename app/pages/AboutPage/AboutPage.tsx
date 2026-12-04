import React from 'react';
import { Trans, useTranslation } from 'react-i18next';
import type { MetaFunction } from 'react-router';

import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';

import i18next from '@/i18n';
import { buildMeta } from '@/lib/seo';

const ISSUES_URL = 'https://github.com/macolmenerori/spainantennas-back/issues';
const AUTHOR_URL = 'https://miguelcolmenero.net';
const SOURCE_URL = 'https://github.com/macolmenerori/spainantennas-front';

export const meta: MetaFunction = () =>
  buildMeta({
    path: '/about',
    title: i18next.t('seo.about.title'),
    description: i18next.t('seo.about.description'),
    imageAlt: i18next.t('seo.ogImageAlt')
  });

type ExternalLinkProps = {
  href: string;
  /** Injected by `Trans` from the translation's tag content. */
  children?: React.ReactNode;
};

/** Accent, underlined link that opens in a new tab (DESIGN.md §6.10). */
function ExternalLink({ href, children }: ExternalLinkProps): React.JSX.Element {
  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      underline="always"
      sx={{ color: 'primary.main', textDecorationColor: 'currentColor', textUnderlineOffset: 3 }}
    >
      {children}
    </Link>
  );
}

export default function AboutPage(): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <Box sx={{ minHeight: '100%', bgcolor: 'background.default' }}>
      <Box sx={{ maxWidth: 720, mx: 'auto', px: 6, pt: 20, pb: 24 }}>
        <Typography variant="eyebrow" component="p" sx={{ color: 'primary.main', mb: 4 }}>
          {t('common.appName')}
        </Typography>
        <Typography variant="displayLg" component="h1" sx={{ color: 'text.primary', mb: 8 }}>
          {t('about.title')}
        </Typography>
        <Divider sx={{ mb: 8 }} />

        <Typography variant="displayMd" component="h2" sx={{ color: 'text.primary', mb: 4 }}>
          {t('about.project.heading')}
        </Typography>
        <Typography variant="bodyLg" sx={{ color: 'text.primary' }}>
          <Trans
            i18nKey="about.project.body"
            components={{ issueLink: <ExternalLink href={ISSUES_URL} /> }}
          />
        </Typography>

        <Divider sx={{ mt: 12, mb: 6 }} />
        <Typography variant="bodySm" sx={{ color: 'text.secondary' }}>
          <Trans
            i18nKey="about.credits"
            components={{
              authorLink: <ExternalLink href={AUTHOR_URL} />,
              sourceLink: <ExternalLink href={SOURCE_URL} />
            }}
          />
        </Typography>
      </Box>
    </Box>
  );
}
