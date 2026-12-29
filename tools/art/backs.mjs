// Contact sheet of every back view: node art/backs.mjs out.png
import { readdirSync } from 'node:fs';
import sharp from 'sharp';
const dir = '../theme/public/images/looks/';
const all = readdirSync(dir);
const seen = new Set();
const files = all.filter((f) => f.endsWith('-back-sm.webp')).filter((f) => { const k = f.replace(/-[a-z]+-back-sm.webp/, ''); return !seen.has(k) && seen.add(k); });
files.push(...all.filter((f) => /^(botanical-midi-dress|poplin-shirt|belted-wrap-coat|longline-cardigan)-[a-z]+-sm\.webp$/.test(f)).filter((f) => !f.includes('back')).slice(0, 8));
const W = 200, H = 350, cols = 8;
const cells = await Promise.all(files.map(async (f, i) => ({ input: await sharp(dir + f).resize(W, H, { fit: 'inside' }).png().toBuffer(), left: (i % cols) * W, top: Math.floor(i / cols) * H })));
await sharp({ create: { width: W * cols, height: H * Math.ceil(files.length / cols), channels: 3, background: '#d9d6cd' } }).composite(cells).png().toFile(process.argv[2]);
console.log(files.length, files.join(' '));
