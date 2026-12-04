// Writes public/sitemap.xml. Runs under plain Node (native type stripping), so it imports
// with relative paths and explicit .ts extensions, not the @/ alias.
import fs from 'node:fs';
import path from 'node:path';

import { SITE_URL } from '../app/lib/site.ts';

// Indexable routes only: /404 is noindex, and ?tech= / ?status= variants share the
// canonical of their path.
const routes = [
  { path: '/', priority: 1.0, changefreq: 'weekly' },
  { path: '/about', priority: 0.3, changefreq: 'monthly' }
];

const today = new Date().toISOString().split('T')[0];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (route) => `  <url>
    <loc>${SITE_URL}${route.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority.toFixed(1)}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

const outputPath = path.join(process.cwd(), 'public', 'sitemap.xml');
fs.writeFileSync(outputPath, sitemap);
console.log(`Sitemap generated at ${outputPath}`);
