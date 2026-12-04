/**
 * Canonical origin of the production site, without a trailing slash. Used for canonical
 * links, Open Graph URLs, robots.txt and the sitemap.
 *
 * Keep this file free of imports: `scripts/generate-sitemap.ts` imports it with plain Node
 * (native type stripping), which cannot resolve the `@/` alias or other dependencies.
 */
export const SITE_URL = 'https://spainantennas.miguelcolmenero.net';
