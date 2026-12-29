// node art/sheet.mjs out.png  -> contact sheet of everything in theme/public/images
import { readdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { products } from './catalogue.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '../../theme/public/images');
const W = 240;
const H = 300;
const cells = [];
for (const [slug, p] of Object.entries(products)) {
  const first = Object.keys(p.colours)[0];
  const bg = await sharp(join(root, 'backdrops', `${slug}.webp`)).resize(W, H).toBuffer();
  const views = p.object ? [first] : [first, `${first}-back`];
  for (const v of views) {
    const fig = p.object
      ? await sharp(join(root, 'looks', `${slug}-${v}.webp`)).resize(W, H, { fit: 'contain', background: '#0000' }).png().toBuffer()
      : await sharp(join(root, 'looks', `${slug}-${v}.webp`)).resize(W + 80).extract({ left: 40, top: 0, width: W, height: H }).png().toBuffer();
    cells.push(await sharp(bg).composite([{ input: fig }]).png().toBuffer());
  }
}
for (const f of (await readdir(join(root, 'editorial'))).filter((n) => n.endsWith('-sm.webp')))
  cells.push(await sharp(join(root, 'editorial', f)).resize(W, H, { fit: 'inside' }).png().toBuffer());
const cols = 10;
await sharp({ create: { width: W * cols, height: H * Math.ceil(cells.length / cols), channels: 3, background: '#eee' } })
  .composite(cells.map((input, i) => ({ input, left: (i % cols) * W, top: Math.floor(i / cols) * H })))
  .png()
  .toFile(process.argv[2]);
console.log(cells.length, 'cells');
