import { buildMeta, OG_IMAGE, preconnectLinks, websiteJsonLd } from '@/lib/seo';
import { SITE_URL } from '@/lib/site';

describe('buildMeta', () => {
  const tags = buildMeta({
    path: '/about',
    title: 'About – SpainAntennas',
    description: 'A description.',
    imageAlt: 'Preview card'
  });

  it('sets the title and description', () => {
    expect(tags).toContainEqual({ title: 'About – SpainAntennas' });
    expect(tags).toContainEqual({ name: 'description', content: 'A description.' });
  });

  it('builds an absolute canonical and og:url from the path', () => {
    expect(tags).toContainEqual({
      tagName: 'link',
      rel: 'canonical',
      href: `${SITE_URL}/about`
    });
    expect(tags).toContainEqual({ property: 'og:url', content: `${SITE_URL}/about` });
  });

  it('marks Spanish as the indexed locale', () => {
    expect(tags).toContainEqual({ property: 'og:locale', content: 'es_ES' });
    expect(tags).toContainEqual({ property: 'og:locale:alternate', content: 'en_GB' });
  });

  it('adds the Open Graph and Twitter preview tags', () => {
    expect(tags).toEqual(
      expect.arrayContaining([
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: 'SpainAntennas' },
        { property: 'og:title', content: 'About – SpainAntennas' },
        { property: 'og:description', content: 'A description.' },
        { property: 'og:image', content: `${SITE_URL}/og-image.png` },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:alt', content: 'Preview card' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: 'About – SpainAntennas' },
        { name: 'twitter:description', content: 'A description.' },
        { name: 'twitter:image', content: OG_IMAGE.url },
        { name: 'twitter:image:alt', content: 'Preview card' }
      ])
    );
  });

  it('uses the bare origin plus a slash for the home page', () => {
    const home = buildMeta({ path: '/', title: 't', description: 'd', imageAlt: 'a' });

    expect(home).toContainEqual({ tagName: 'link', rel: 'canonical', href: `${SITE_URL}/` });
  });
});

describe('websiteJsonLd', () => {
  it('describes the site as a schema.org WebSite', () => {
    expect(websiteJsonLd('A description.')).toEqual({
      'script:ld+json': {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'SpainAntennas',
        url: SITE_URL,
        description: 'A description.',
        inLanguage: ['es', 'en'],
        author: { '@type': 'Person', name: 'Miguel Colmenero', url: 'https://miguelcolmenero.net' }
      }
    });
  });
});

describe('preconnectLinks', () => {
  const mapbox = { rel: 'preconnect', href: 'https://api.mapbox.com', crossOrigin: 'anonymous' };

  it('preconnects to the API origin and to Mapbox', () => {
    expect(preconnectLinks('https://api.example.test:8443/some/path')).toEqual([
      { rel: 'preconnect', href: 'https://api.example.test:8443', crossOrigin: 'anonymous' },
      mapbox
    ]);
  });

  it.each([
    ['missing', undefined],
    ['empty', ''],
    ['invalid', 'not a url']
  ])('skips the API hint when the base URL is %s', (_, apiBaseUrl) => {
    expect(preconnectLinks(apiBaseUrl)).toEqual([mapbox]);
  });
});
