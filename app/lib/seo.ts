import type { LinkDescriptor, MetaDescriptor } from 'react-router';

import { SITE_URL } from '@/lib/site';

export const SITE_NAME = 'SpainAntennas';

/** Social preview card in `public/` (source: `og-image.svg`). */
export const OG_IMAGE = {
  url: `${SITE_URL}/og-image.png`,
  width: 1200,
  height: 630
} as const;

const AUTHOR = { name: 'Miguel Colmenero', url: 'https://miguelcolmenero.net' } as const;

/** Mapbox serves the styles, tiles and glyphs the map loads first. */
const MAPBOX_API_ORIGIN = 'https://api.mapbox.com';

/**
 * Meta tags for an indexable page: title, description, canonical, Open Graph and Twitter.
 * Strings come in already translated. Spanish is the indexed language (the prerendered
 * HTML is Spanish), so the locale tags are fixed.
 */
export function buildMeta({
  path,
  title,
  description,
  imageAlt
}: {
  path: string;
  title: string;
  description: string;
  imageAlt: string;
}): MetaDescriptor[] {
  const url = SITE_URL + path;

  return [
    { title },
    { name: 'description', content: description },
    { tagName: 'link', rel: 'canonical', href: url },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: SITE_NAME },
    { property: 'og:locale', content: 'es_ES' },
    { property: 'og:locale:alternate', content: 'en_GB' },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: url },
    { property: 'og:image', content: OG_IMAGE.url },
    { property: 'og:image:width', content: String(OG_IMAGE.width) },
    { property: 'og:image:height', content: String(OG_IMAGE.height) },
    { property: 'og:image:alt', content: imageAlt },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: OG_IMAGE.url },
    { name: 'twitter:image:alt', content: imageAlt }
  ];
}

/** schema.org WebSite structured data, emitted on the home page only. */
export function websiteJsonLd(description: string): MetaDescriptor {
  return {
    'script:ld+json': {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE_NAME,
      url: SITE_URL,
      description,
      inLanguage: ['es', 'en'],
      author: { '@type': 'Person', name: AUTHOR.name, url: AUTHOR.url }
    }
  };
}

/**
 * Preconnect hints for the origins the map page needs first. The API origin is skipped
 * when the base URL is empty or invalid, so a misconfigured build still renders.
 */
export function preconnectLinks(apiBaseUrl: string | undefined): LinkDescriptor[] {
  const links: LinkDescriptor[] = [];

  try {
    if (apiBaseUrl) {
      links.push({ rel: 'preconnect', href: new URL(apiBaseUrl).origin, crossOrigin: 'anonymous' });
    }
  } catch {
    // Invalid URL: no hint for the API.
  }

  links.push({ rel: 'preconnect', href: MAPBOX_API_ORIGIN, crossOrigin: 'anonymous' });

  return links;
}
