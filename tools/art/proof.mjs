// Renders a contact sheet so the drawings can be checked by eye.
import sharp from 'sharp';
import { figureSvg } from './figure.mjs';

const specs = [
  { pose: 'relaxed', skin: '#8a5a3f', lips: '#8c3b34', hair: { style: 'crop', color: '#1c1210' }, legs: { type: 'slim', color: '#22242e' }, top: { color: '#e8dfd0', texture: 'fine', neck: 'turtle' }, outer: { color: '#a3171b', texture: 'wool', ease: 14, hem: 1010, flare: 26, lapel: { depth: 470 }, buttons: [500, 600, 2], pockets: { type: 'welt', y: 640, x: 64 }, boxy: true } },
  { pose: 'akimbo', skin: '#f0cdb0', hair: { style: 'bob', color: '#d2a254' }, legs: { type: 'bare' }, top: { color: '#8a4a2c', texture: 'leather', neck: 'mock', sleeve: 'short', hem: 960, flare: 14, seams: true, gloss: 0.5 } },
  { pose: 'pocket', skin: '#f1d0b4', hair: { style: 'long', color: '#a8703f' }, legs: { type: 'slim', color: '#20232f', texture: 'cord' }, top: { color: '#c98f55', texture: 'fine', neck: 'turtle', sleeve: 'short', hem: 560 } },
  { pose: 'lapel', skin: '#5f3b2a', lips: '#8a3a3c', hair: { style: 'crop', color: '#17100e' }, legs: { type: 'straight', color: '#4a4744', texture: 'check', accent: '#8f8a80' }, top: { color: '#d8c3a0', texture: 'fine', neck: 'turtle' }, outer: { color: '#c9985a', texture: 'wool', ease: 16, hem: 760, boxy: true, open: 34, lapel: { depth: 500 }, pockets: { type: 'patch', y: 610, x: 74 } } },
  { pose: 'elbow', skin: '#eac3a4', hair: { style: 'afro', color: '#6b2c17' }, legs: { type: 'bare' }, top: { color: '#9c3d22', texture: 'rib', neck: 'mock', hem: 1000, flare: 26, ease: 6, puff: 16, cuff: 'deep' } },
  { pose: 'folded', skin: '#c99470', hair: { style: 'bun', color: '#241612' }, legs: { type: 'wide', color: '#2c3a5c', texture: 'wool', belt: '#5a3a2a' }, top: { color: '#e9e2d4', texture: 'plain', neck: 'shirt', ease: 14, hem: 520, cuff: 'std', placket: true, buttons: [350, 490, 4] } },
];
const png = await Promise.all(specs.map((s) => sharp(Buffer.from(figureSvg(s))).resize(400).png().toBuffer()));
const out = process.argv[2];
if (process.argv[3]) await sharp(Buffer.from(figureSvg(specs[+process.argv[3]]))).extract({ left: 150, top: 0, width: 500, height: 720 }).flatten({ background: '#cfc8b8' }).png().toFile(process.argv[3] + '.tmp.png');
await sharp({ create: { width: 400 * specs.length, height: 700, channels: 3, background: '#e9e7e2' } })
  .composite(png.map((input, i) => ({ input, left: i * 400, top: 0 })))
  .png()
  .toFile(out);
