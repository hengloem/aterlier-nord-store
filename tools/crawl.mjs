// Reads every prerendered page and reports links and files that lead nowhere,
// pictures without alt, duplicate ids, missing titles and heading mistakes.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2] ?? 'theme/dist/atelier-nord/browser';
const pages = readdirSync(root, { recursive: true }).filter((f) => f.endsWith('index.html'));
const routes = new Set(pages.map((p) => '/' + p.replaceAll('\\', '/').replace(/\/?index\.html$/, '')));
const problems = new Map();
const report = (what, where) => problems.set(what, [...(problems.get(what) ?? []), where]);
const titles = new Map();

for (const p of pages) {
  const html = readFileSync(join(root, p), 'utf8');
  const at = '/' + p.replaceAll('\\', '/').replace(/\/?index\.html$/, '');
  const body = html.slice(html.indexOf('<body'));

  for (const [, href] of html.matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)) {
    if (/^(https?:|mailto:|tel:|#)/.test(href)) continue;
    const path = decodeURI(href.replace(/&amp;/g, '&')).split(/[?#]/)[0].replace(/\/$/, '') || '/';
    if (!routes.has(path)) report(`dead link ${href}`, at);
  }
  const files = [...html.matchAll(/\s(?:src|href)="([^"]+\.(?:webp|jpg|png|svg|js|css|webmanifest|woff2))"/g)].map((m) => m[1]);
  for (const [, set] of html.matchAll(/\ssrcset="([^"]+)"/g)) files.push(...set.split(',').map((s) => s.trim().split(' ')[0]));
  for (const f of files) if (!/^https?:/.test(f) && !existsSync(join(root, f))) report(`missing file ${f}`, at);

  for (const [img] of body.matchAll(/<img\b[^>]*>/g)) if (!/\salt(=|\s|>)/.test(img)) report('img without alt', at);
  const ids = [...body.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) report(`duplicate id ${id}`, at);
  const h1 = (body.match(/<h1\b/g) ?? []).length;
  if (h1 !== 1) report(`${h1} h1 elements`, at);
  const title = html.match(/<title>([^<]*)/)?.[1];
  titles.set(title, [...(titles.get(title) ?? []), at]);
  if (!/<meta name="description" content="[^"]{20,}/.test(html)) report('short or missing description', at);
  for (const [, name] of body.matchAll(/\{\{\s*([^}]+)\}\}/g)) report(`unrendered template ${name}`, at);
}
for (const [t, at] of titles) if (at.length > 1) report(`title used more than once: ${t}`, at.join(' '));

console.log(`${pages.length} pages read`);
for (const [what, where] of problems) console.log(`- ${what}: ${where.length} (${where.slice(0, 4).join(', ')})`);
if (!problems.size) console.log('no problems');
