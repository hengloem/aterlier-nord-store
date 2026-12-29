// Botanical backdrops: three depths of foliage, hazed back towards the paper.
import { defs, lerp, line, mix, nextId, rng, shade } from './lib.mjs';

export function leaf(x, y, len, wide, deg, color, { veins = 5, detail = true } = {}) {
  const w = len * wide;
  const half = (s) => `M0 0C${len * 0.18} ${s * w * 0.62} ${len * 0.62} ${s * w * 0.66} ${len} 0L0 0Z`;
  let g = `<path d="${half(-1)}" fill="${shade(color, 0.07)}"/><path d="${half(1)}" fill="${shade(color, -0.12)}"/>`;
  if (detail) {
    g += `<path d="M${-len * 0.08} 0L${len * 0.97} 0" stroke="${shade(color, 0.32)}" stroke-width="${Math.max(1.2, len * 0.011)}" opacity=".75"/>`;
    for (let i = 1; i <= veins; i++) {
      const u = (i / (veins + 1)) * 0.86;
      const e = w * 0.41 * Math.sin(Math.PI * Math.min(1, u * 1.12 + 0.08));
      for (const s of [-1, 1])
        g += `<path d="M${len * u} 0Q${len * (u + 0.07)} ${s * e * 0.5} ${len * (u + 0.15)} ${s * e}" fill="none" stroke="${shade(color, s < 0 ? 0.28 : -0.24)}" stroke-width="${Math.max(0.8, len * 0.005)}" opacity=".5"/>`;
    }
  }
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg.toFixed(1)})">${g}</g>`;
}

const along = (pts, t) => {
  const n = pts.length - 1;
  const i = Math.min(Math.floor(t * n), n - 1);
  const u = t * n - i;
  const a = pts[i];
  const b = pts[i + 1];
  return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI];
};

const PLANTS = {
  ficus: { n: 7, l: 0.36, w: 0.56, a: 52 },
  olive: { n: 15, l: 0.2, w: 0.27, a: 44 },
  eucalyptus: { n: 9, l: 0.17, w: 0.98, a: 62 },
  autumn: { n: 7, l: 0.27, w: 0.62, a: 48 },
  laurel: { n: 10, l: 0.28, w: 0.38, a: 46 },
  blossom: { n: 9, l: 0.18, w: 0.5, a: 50 },
  citrus: { n: 9, l: 0.25, w: 0.44, a: 50 },
};

export function branch(kind, x, y, len, deg, color, r, detail) {
  const bend = (r() - 0.5) * 0.5;
  const pts = [];
  for (let i = 0, px = x, py = y, q = (deg * Math.PI) / 180; i <= 8; i++) {
    pts.push([px, py]);
    px += (Math.cos(q) * len) / 8;
    py += (Math.sin(q) * len) / 8;
    q += bend / 8;
  }
  let s = line(pts, shade(color, -0.25), Math.max(2, len * 0.009), 0.9);
  if (kind === 'fern' || kind === 'palm') {
    const fern = kind === 'fern';
    const n = fern ? 24 : 17;
    for (let i = 1; i < n; i++) {
      const t = i / n;
      const [px, py, q] = along(pts, t);
      const l = len * (fern ? 0.3 : 0.52) * Math.sin(Math.PI * (0.12 + t * 0.86)) ** 0.8;
      for (const sd of [-1, 1])
        s += leaf(px, py, l, fern ? 0.2 : 0.11, q + sd * lerp(74, 34, t), mix(color, '#ffffff', r() * 0.06), { veins: 0, detail });
    }
    return s;
  }
  const K = PLANTS[kind];
  for (let i = 0; i <= K.n; i++) {
    const t = 0.08 + (i / K.n) * 0.92;
    const [px, py, q] = along(pts, t);
    const sd = i === K.n ? 0 : i % 2 ? 1 : -1;
    const l = len * K.l * lerp(1.05, 0.72, t) * (0.88 + r() * 0.24);
    const col = mix(color, r() > 0.5 ? '#f3e6c4' : '#1f2a22', r() * 0.13);
    s += leaf(px, py, l, K.w, q + sd * (K.a + (r() - 0.5) * 18), col, { detail });
    if (kind === 'eucalyptus' && sd) s += leaf(px, py, l * 0.94, K.w, q - sd * K.a, col, { detail });
  }
  return s;
}

function flower(x, y, rad, color, r) {
  let s = '';
  for (let ring = 0; ring < 2; ring++)
    for (let i = 0; i < 5; i++) {
      const q = rad * (ring ? 0.68 : 1);
      s += `<g transform="translate(${x} ${y}) rotate(${i * 72 + ring * 36 + r() * 10})"><path d="M0 0C${q * 0.2} ${-q * 0.62} ${q} ${-q * 0.6} ${q} 0C${q} ${q * 0.6} ${q * 0.2} ${q * 0.62} 0 0Z" fill="${shade(color, ring ? 0.12 : -0.06)}" stroke="${shade(color, -0.3)}" stroke-width="1" stroke-opacity=".3"/></g>`;
    }
  return s + `<circle cx="${x}" cy="${y}" r="${rad * 0.17}" fill="#c9a255"/>`;
}

const fruit = (x, y, rad, color) =>
  `<circle cx="${x}" cy="${y}" r="${rad}" fill="${color}"/><circle cx="${x + rad * 0.2}" cy="${y + rad * 0.25}" r="${rad * 0.8}" fill="${shade(color, -0.35)}" opacity=".35" filter="url(#b8)"/><circle cx="${x - rad * 0.35}" cy="${y - rad * 0.35}" r="${rad * 0.3}" fill="#fff3da" opacity=".45" filter="url(#b4)"/>`;

export function backdrop({ paper, plant, kind, seed = 1, w = 1000, h = 1250, haze = 0.2, accent, density = 1 }) {
  const r = rng(seed * 97 + 13);
  const id = nextId('bg');
  const m = Math.max(w, h);
  let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="${shade(paper, 0.22)}"/><stop offset=".55" stop-color="${paper}"/><stop offset="1" stop-color="${shade(paper, -0.14)}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#${id})"/>`;
  const layer = (count, len, t, blur, detail) => {
    const col = mix(paper, plant, t);
    let g = '';
    for (let i = 0; i < count; i++) {
      const u = (i + 0.2 + r() * 0.6) / count;
      const side = r();
      const left = side < 0.86;
      const [x, y, a] =
        side < 0.72
          ? [u * w * 1.1 - w * 0.05, h * (0.92 + r() * 0.2), -90 + (r() - 0.5) * 56]
          : [left ? -w * 0.06 : w * 1.06, h * (0.2 + r() * 0.6), (left ? -34 : 214) + (r() - 0.5) * 40];
      g += branch(kind, x, y, m * len * (0.85 + r() * 0.35), a, mix(col, r() > 0.5 ? '#c8b27a' : '#33473c', r() * 0.12), r, detail);
    }
    if (accent && detail) {
      const n = kind === 'blossom' ? 9 : 5;
      for (let i = 0; i < n; i++) {
        const x = (0.08 + 0.84 * ((i + r()) / n)) * w;
        const y = (0.12 + r() * 0.7) * h;
        g +=
          kind === 'blossom'
            ? flower(x, y, m * (0.045 + r() * 0.035), mix(paper, accent, t), r)
            : fruit(x, y, m * (0.028 + r() * 0.012), mix(paper, accent, Math.min(1, t + 0.1)));
      }
    }
    return `<g ${blur ? `filter="url(#b${blur})"` : ''}>${g}</g>`;
  };
  const n = (k) => Math.max(2, Math.round(k * density * (w / h > 1.1 ? 1.7 : 1)));
  s += layer(n(4), 0.95, 0.34, 14, false);
  s += layer(n(4), 0.8, 0.58, 4, true);
  s += layer(n(3), 0.66, 0.86, 0, true);
  s += `<ellipse cx="${w * 0.3}" cy="${h * 0.16}" rx="${w * 0.5}" ry="${h * 0.3}" fill="${shade(paper, 0.55)}" opacity=".4" filter="url(#b40)"/>`;
  s += `<rect width="${w}" height="${h}" fill="${paper}" opacity="${haze}"/><rect width="${w}" height="${h}" filter="url(#grain)" opacity=".13"/>`;
  return s;
}

export const backdropSvg = (o) => {
  const { w = 1000, h = 1250 } = o;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${defs(w, h)}${backdrop(o)}</svg>`;
};
