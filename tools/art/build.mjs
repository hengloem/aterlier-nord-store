// node art/build.mjs [--only=slug,slug] [--proof=file.png]
// Draws every image of the theme into theme/public/images.
import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { backdropSvg } from './backdrop.mjs';
import { fabricOf, products } from './catalogue.mjs';
import { figureSvg } from './figure.mjs';
import { Sheet, cloth, defs, resetIds, shade } from './lib.mjs';
import { objectSvg } from './objects.mjs';
import { scenes } from './scenes.mjs';

const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split('=')[1];
const only = arg('only')?.split(',');
const out = join(dirname(fileURLToPath(import.meta.url)), '../../theme/public/images');
const backsOnly = process.argv.includes('--backs');
const wants = (k) => !only || only.includes(k);
const jobs = [];

const save = async (svg, file, sizes, quality = 82) => {
  const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 1 }).toBuffer();
  await Promise.all(
    sizes.map(([w, suffix]) =>
      sharp(png).resize(w).webp({ quality, alphaQuality: 90, effort: 5 }).toFile(join(out, `${file}${suffix}.webp`)),
    ),
  );
};
const cut = [[800, ''], [440, '-sm']];
const wide = [[1600, ''], [800, '-sm']];

const swatch = (color, texture, accent) => {
  const s = 800;
  const sheet = new Sheet([[-30, -30], [-36, 400], [-30, 830]], [[830, -30], [836, 400], [830, 830]]);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="150 150 420 420" width="${s}" height="${s}">${defs(s, s)}${cloth(sheet, color, { w: s, h: s, texture, accent: accent ?? shade(color, 0.35), depth: 0.35, folds: 3, seed: 6 })}</svg>`;
};

let seed = 0;
for (const [slug, p] of Object.entries(products)) {
  seed++;
  const n = seed;
  if (!wants(slug)) continue;
  const [paper, plant, kind, accent] = p.paper;
  jobs.push(() => save(backdropSvg({ paper, plant, kind, accent, seed: n }), `backdrops/${slug}`, [[1000, ''], [500, '-sm']], 78));
  for (const [name, hex] of Object.entries(p.colours)) {
    const a = p.accents?.[name];
    jobs.push(() => save(swatch(hex, fabricOf(slug, hex, a), a), `fabrics/${slug}-${name}`, [[700, '']], 74));
    if (p.object) jobs.push(() => save(objectSvg(p.object(hex, a)), `looks/${slug}-${name}`, cut));
    else {
      jobs.push(() => save(figureSvg(p.look(hex, a)), `looks/${slug}-${name}`, cut));
      jobs.push(Object.assign(() => save(figureSvg({ ...p.look(hex, a), back: true }), `looks/${slug}-${name}-back`, cut), { back: true }));
    }
  }
}
for (const [name, draw] of Object.entries(scenes)) if (wants(name)) jobs.push(() => save(draw(), `editorial/${name}`, wide, 80));
const bands = {
  meadow: ['#d3cab8', '#77835f', 'ficus', undefined, 41],
  bracken: ['#a9b7a4', '#3f6b54', 'fern', undefined, 42],
  ember: ['#c4ad8e', '#c47a2a', 'autumn', undefined, 43],
  bloom: ['#bfa7a0', '#6d5a5c', 'blossom', '#b9687c', 44],
};
for (const [name, [paper, plant, kind, accent, sd]] of Object.entries(bands))
  if (wants(name)) jobs.push(() => save(backdropSvg({ paper, plant, kind, accent, seed: sd, w: 1600, h: 1000 }), `editorial/${name}`, wide, 78));

for (const d of ['looks', 'backdrops', 'fabrics', 'editorial']) await mkdir(join(out, d), { recursive: true });
const queue = (backsOnly ? jobs.filter((j) => j.back) : jobs).map((run, i) => [i, run]);
let done = 0;
await Promise.all(
  Array.from({ length: 5 }, async () => {
    for (let j; (j = queue.shift()); ) {
      resetIds();
      await j[1]();
      done++;
    }
  }),
);
console.log(`${done} images drawn`);
