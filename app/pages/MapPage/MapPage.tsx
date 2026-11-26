import React from 'react';
import { useTranslation } from 'react-i18next';
import type { MetaFunction } from 'react-router';

// TODO: replace hard-coded strings with i18n keys and buildMeta once i18n and seo.ts exist.
export const meta: MetaFunction = () => [{ title: 'Map – SpainAntennas' }];

export default function MapPage(): React.JSX.Element {
  const { t } = useTranslation();

  return <h1>{t('map.h1')}</h1>;
}
