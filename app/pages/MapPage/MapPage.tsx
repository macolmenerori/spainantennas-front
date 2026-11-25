import React from 'react';
import type { MetaFunction } from 'react-router';

// TODO: replace hard-coded strings with i18n keys and buildMeta once i18n and seo.ts exist.
export const meta: MetaFunction = () => [{ title: 'Map – SpainAntennas' }];

export default function MapPage(): React.JSX.Element {
  return <h1>Map</h1>;
}
