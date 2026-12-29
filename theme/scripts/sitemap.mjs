// Runs after `npm run build`. Collects the canonical address of every prerendered
// page and writes sitemap.xml next to them. Addresses start with `siteUrl`
// from src/app/core/theme.config.ts.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const root = 'dist/atelier-nord/browser';
const hidden = /\/(404|account|account\/sign-in|cart|checkout|coming-soon|elements|wishlist)$/;

const files = (await readdir(root, { recursive: true })).filter((f) => f.endsWith('index.html'));
const pages = await Promise.all(files.map((f) => readFile(join(root, f), 'utf8')));
const found = pages
  .map((html) => html.match(/<link rel="canonical" href="([^"]+)"/)?.[1])
  .filter((u) => u && !hidden.test(u));
const urls = [...new Set(found)].sort();

await writeFile(
  join(root, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>
`,
);
console.log(`sitemap.xml: ${urls.length} pages`);
