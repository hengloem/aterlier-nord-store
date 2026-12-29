// Draws every picture the item page needs. Build the theme first, then:
//   node tools/promo/build.mjs
// Uses the Edge or Chrome that is already installed. Results: tools/promo/out
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { serve } from '../serve.mjs';
import { openBrowser } from './browser.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const theme = join(here, '../../theme');
const out = join(here, 'out');
mkdirSync(join(out, 'screenshots'), { recursive: true });

const server = await serve(4399, undefined, { promo: here, fonts: join(theme, 'src/fonts') });

const browser = await openBrowser();
const shot = async (path, w, h) => sharp(await browser.shot(`http://localhost:4399${path}`, w, h));

const frame = (pages, w, h, extra = '') => `/promo/frame.html?pages=${pages}&w=${w}&h=${h}${extra}`;
const jpg = { quality: 90, chromaSubsampling: '4:4:4' };
const page = (name, path, h = 900, extra = '') => async () => (await shot(frame(path, 1440, h, extra), 1440, h)).jpeg(jpg).toFile(join(out, 'screenshots', name));

const jobs = [
  async () => (await shot('/promo/cover.html?kind=cover', 1180, 600)).resize(590, 300).jpeg({ quality: 95, chromaSubsampling: '4:4:4' }).toFile(join(out, '01_preview.jpg')),
  async () => (await shot('/promo/cover.html?kind=thumb', 640, 640)).resize(80, 80).png().toFile(join(out, 'thumbnail.png')),
  async () => (await shot('/promo/cover.html?kind=share', 1200, 630)).jpeg(jpg).toFile(join(theme, 'public/images/share.jpg')),
  page('01_home-lookbook.jpg', '/', 900, '&empty=1'),
  page('02_home-editorial.jpg', '/home/editorial', 900),
  page('03_home-split.jpg', '/home/split', 900),
  page('04_shop.jpg', '/shop', 1500),
  page('05_product.jpg', '/product/wool-blend-coat', 900),
  page('06_collection.jpg', '/collections/knit-room', 1400),
  page('07_dark-mode.jpg', '/product/botanical-midi-dress', 900, '&scheme=dark'),
  page('08_checkout.jpg', '/checkout', 900),
  page('09_journal.jpg', '/journal', 1500),
  page('10_elements.jpg', '/elements', 2400),
  async () => (await shot(frame('/,/shop,/product/leather-look-dress,/cart', 390, 844, '&gap=40'), 1840, 1000)).jpeg(jpg).toFile(join(out, 'screenshots', '11_mobile.jpg')),
];

// Three pages at a time keep the computer usable.
const queue = [...jobs];
try {
  await Promise.all(Array.from({ length: 3 }, async () => { while (queue.length) await queue.shift()(); }));
  console.log(`${jobs.length} pictures drawn`);
} finally {
  await browser.close();
  server.close();
}
