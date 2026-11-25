import React from 'react';
import type { MetaFunction } from 'react-router';

// TODO: replace hard-coded strings with i18n keys and buildMeta once i18n and seo.ts exist.
export const meta: MetaFunction = () => [{ title: 'About – SpainAntennas' }];

export default function AboutPage(): React.JSX.Element {
  return <h1>About</h1>;
}
