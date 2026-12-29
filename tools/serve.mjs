// Serves the built theme the way a plain static host would.
//   node tools/serve.mjs [port] [folder]
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
export const built = join(here, '../theme/dist/atelier-nord/browser');
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain', '.xml': 'application/xml',
};

/** `mounts` maps a first path segment to another folder: { promo: '/some/folder' } */
export function serve(port, root = built, mounts = {}) {
  const server = createServer((req, res) => {
    let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([.][.][\\/])+/, '');
    let base = root;
    const first = path.split(/[\\/]/)[1];
    if (mounts[first]) {
      base = mounts[first];
      path = path.slice(first.length + 1);
    }
    let file = join(base, path);
    let status = 200;
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!existsSync(file)) {
      // Orders exist only in the browser; everything else really is missing.
      const order = /[\\/]order[\\/]/.test(path);
      status = order ? 200 : 404;
      file = join(root, order ? 'index.csr.html' : '404/index.html');
      if (extname(path) || !existsSync(file)) return res.writeHead(404).end('Not found');
    }
    res.writeHead(status, { 'content-type': types[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    createReadStream(file).pipe(res);
  });
  return new Promise((ok) => server.listen(port, '127.0.0.1', () => ok(server)));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2] ?? 4300);
  await serve(port, process.argv[3]);
  console.log(`http://localhost:${port}`);
}
