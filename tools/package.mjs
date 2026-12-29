// Puts together what is uploaded to ThemeForest. Run promo/build.mjs first.
//   node tools/package.mjs
// Result: release/
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const theme = join(root, 'theme');
const docs = join(root, 'documentation');
const promo = join(root, 'tools/promo/out');
const release = join(root, 'release');
const { version } = JSON.parse(readFileSync(join(theme, 'package.json'), 'utf8'));

// The guide shows the shop itself and uses its typeface.
mkdirSync(join(docs, 'assets/fonts'), { recursive: true });
for (const f of readdirSync(join(theme, 'src/fonts')).filter((f) => !f.includes('-ext-'))) cpSync(join(theme, 'src/fonts', f), join(docs, 'assets/fonts', f));
cpSync(join(promo, 'screenshots/01_home-lookbook.jpg'), join(docs, 'assets/home.jpg'));

const stage = mkdtempSync(join(tmpdir(), 'atelier-nord-'));
const skip = new Set(['node_modules', 'dist', '.angular', '.vscode', 'coverage']);
cpSync(theme, join(stage, 'Template'), { recursive: true, filter: (from) => !skip.has(relative(theme, from).split(sep)[0]) });
cpSync(docs, join(stage, 'Documentation'), { recursive: true });

// Windows and macOS both ship bsdtar, which writes ZIP files.
const tar = process.platform === 'win32' ? 'C:/Windows/System32/tar.exe' : 'tar';
const zip = (file, from, names) => {
  rmSync(file, { force: true });
  execFileSync(tar, ['-a', '-cf', file, '-C', from, ...names]);
};
mkdirSync(release, { recursive: true });
const main = `atelier-nord-${version}.zip`;
zip(join(release, main), stage, ['Template', 'Documentation']);
zip(join(release, 'theme-preview.zip'), join(promo, 'screenshots'), readdirSync(join(promo, 'screenshots')));
cpSync(join(promo, '01_preview.jpg'), join(release, '01_preview.jpg'));
cpSync(join(promo, 'thumbnail.png'), join(release, 'thumbnail.png'));
rmSync(stage, { recursive: true, force: true });

const listed = execFileSync(tar, ['-tf', join(release, main)], { encoding: 'utf8' }).trim().split(/\r?\n/);
const stray = listed.filter((f) => /node_modules|\/dist\/|\.angular\/|\.claude|axe|\.log$|\.env/i.test(f));
if (stray.length) throw new Error(`Should not ship: ${stray.join(', ')}`);
for (const need of ['Template/package.json', 'Template/package-lock.json', 'Template/angular.json', 'Template/src/fonts/OFL.txt', 'Template/public/images/share.jpg', 'Documentation/index.html', 'Documentation/assets/home.jpg'])
  if (!listed.includes(need)) throw new Error(`Missing: ${need}`);

for (const f of readdirSync(release).filter((f) => existsSync(join(release, f)))) console.log(`${(statSync(join(release, f)).size / 1024).toFixed(0).padStart(7)} kB  ${f}`);
console.log(`${listed.length} entries in ${main}`);
