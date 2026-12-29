// Small vector-drawing kit used to generate the original artwork of the theme.
// Everything is drawn from "sheets": a left contour, a right contour and the
// lines that flow between them. Ribs, folds, checks and shading all follow the
// same flow, which is what makes the cloth look worn rather than flat.

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (t) => {
  t = clamp(t);
  return t * t * (3 - 2 * t);
};
const f = (n) => Math.round(n * 10) / 10;

export function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- colour ---------- */
export const hex2rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const rgb2hex = (c) =>
  '#' + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, t) => {
  const x = hex2rgb(a);
  const y = hex2rgb(b);
  return rgb2hex(x.map((v, i) => lerp(v, y[i], t)));
};
/** Darken towards a warm black, lighten towards a warm white. */
export const shade = (c, k) => (k < 0 ? mix(c, '#140b10', -k) : mix(c, '#fff6e6', k));

/* ---------- geometry ---------- */
export function spline(pts, { start = 'M', closed = false } = {}) {
  const n = pts.length;
  const at = (i) => (closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]);
  let d = `${start}${f(pts[0][0])} ${f(pts[0][1])}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(
      p2[0] - (p3[0] - p1[0]) / 6,
    )} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return closed ? d + 'Z' : d;
}

function resample(pts, per = 5) {
  const out = [];
  const at = (i) => pts[clamp(i, 0, pts.length - 1)];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < per; k++) {
      const t = k / per;
      const row = b.map(
        (_, j) =>
          0.5 *
          (2 * b[j] +
            (c[j] - a[j]) * t +
            (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
            (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t),
      );
      out.push(row);
    }
  }
  out.push([...pts.at(-1)]);
  return out;
}

export class Sheet {
  constructor(L, R, { hem = 0, top = 0 } = {}) {
    this.L = L;
    this.R = R;
    this.hem = hem;
    this.top = top;
  }
  row(i, t) {
    const a = this.L[i];
    const b = this.R[i];
    const sag = Math.sin(Math.PI * clamp(t)) * 4 * 0.25;
    const k = i / (this.L.length - 1);
    const drop = lerp(this.top, this.hem, k) * sag;
    return [lerp(a[0], b[0], t), lerp(a[1], b[1], t) + drop];
  }
  flow(t, wobble) {
    return this.L.map((_, i) => {
      const p = this.row(i, t);
      return wobble ? [p[0] + wobble(i), p[1]] : p;
    });
  }
  cross(k, n = 9) {
    // k in 0..1 along the sheet
    const x = k * (this.L.length - 1);
    const i = Math.min(Math.floor(x), this.L.length - 2);
    const u = x - i;
    return Array.from({ length: n }, (_, j) => {
      const a = this.row(i, j / (n - 1));
      const b = this.row(i + 1, j / (n - 1));
      return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
    });
  }
  get width() {
    const m = this.L.map((a, i) => Math.hypot(a[0] - this.R[i][0], a[1] - this.R[i][1]));
    return m.reduce((x, y) => x + y, 0) / m.length;
  }
  get length() {
    const c = this.flow(0.5);
    return c.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - c[i][0], p[1] - c[i][1]), 0);
  }
  path() {
    const n = this.L.length - 1;
    const arc = (i, rev) => {
      const pts = Array.from({ length: 7 }, (_, j) => this.row(i, rev ? 1 - j / 6 : j / 6));
      return pts.slice(1, -1).map((p) => `L${f(p[0])} ${f(p[1])}`).join('');
    };
    return (
      spline(this.L) +
      arc(n, false) +
      spline([...this.R].reverse(), { start: 'L' }) +
      arc(0, true) +
      'Z'
    );
  }
}

/** Tapered limb through [x, y, width] joints. */
export function limb(joints, { per = 6, hem = 0, top = 0 } = {}) {
  const c = resample(joints, per);
  const L = [];
  const R = [];
  c.forEach((p, i) => {
    const a = c[Math.max(0, i - 1)];
    const b = c[Math.min(c.length - 1, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / len;
    const ny = (b[0] - a[0]) / len;
    L.push([p[0] + (nx * p[2]) / 2, p[1] + (ny * p[2]) / 2]);
    R.push([p[0] - (nx * p[2]) / 2, p[1] - (ny * p[2]) / 2]);
  });
  return new Sheet(L, R, { hem, top });
}

/** Mirrored sheet around x = cx from a half contour of [halfWidth, y]. */
export const symmetric = (half, cx, opt) =>
  new Sheet(
    half.map(([w, y]) => [cx - w, y]),
    half.map(([w, y]) => [cx + w, y]),
    opt,
  );

export const densify = (sheet, per = 4) => {
  const s = new Sheet(resample(sheet.L, per), resample(sheet.R, per));
  s.hem = sheet.hem;
  s.top = sheet.top;
  return s;
};

export const warp = (sheet, fn) => {
  const s = new Sheet(sheet.L.map(fn), sheet.R.map(fn));
  s.hem = sheet.hem;
  s.top = sheet.top;
  return s;
};

/* ---------- svg ---------- */
let uid = 0;
export const nextId = (p = 'i') => `${p}${++uid}`;
export const resetIds = () => {
  uid = 0;
};

export const line = (pts, color, w, o = 1, extra = '') =>
  `<path d="${spline(pts)}" fill="none" stroke="${color}" stroke-width="${f(w)}" stroke-opacity="${o}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

export function defs(w, h) {
  const region = `filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}"`;
  const blur = [2, 4, 8, 14, 24, 40]
    .map((n) => `<filter id="b${n}" ${region}><feGaussianBlur stdDeviation="${n}"/></filter>`)
    .join('');
  const noise = (id, freq, oct, k, b, rgb) =>
    `<filter id="${id}" ${region}><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="${oct}" seed="7"/><feColorMatrix values="0 0 0 0 ${rgb} 0 0 0 0 ${rgb} 0 0 0 0 ${rgb} 0 ${k} 0 0 ${b}"/></filter>`;
  return `<defs>${blur}${noise('woolD', 0.75, 2, 3.2, -1.55, 0.05)}${noise('woolL', 0.62, 2, 3.4, -1.75, 1)}${noise('boucleD', 0.13, 3, 4.2, -2, 0.05)}${noise('boucleL', 0.15, 3, 4.2, -2.1, 1)}${noise('grain', 0.9, 2, 2.4, -1.1, 0.1)}${noise('cloud', '0.004 0.007', 4, 3, -1.2, 1)}</defs>`;
}

/* ---------- cloth ---------- */
export function cloth(sheet, color, opt = {}) {
  const {
    texture = 'plain',
    gloss = 0.3,
    depth = 1,
    folds = 0,
    foldFrom = 0.1,
    foldTo = 1,
    seed = 3,
    w = 800,
    h = 1400,
    accent = shade(color, 0.35),
    light = 0.3,
    edge = 0.35,
    extra = '',
    under = 0,
    edgeFrom = 0,
  } = opt;
  const s = densify(sheet, 2);
  const d = s.path();
  const id = nextId('c');
  const W = s.width;
  const dark = shade(color, -0.5);
  const deep = shade(color, -0.72);
  const lite = shade(color, 0.5);
  const r = rng(seed);
  const n = s.L.length;
  let g = '';

  // form
  g += line(s.flow(light), lite, W * 0.42, 0.34 * (0.6 + gloss), `filter="url(#b${W > 90 ? 24 : 8})"`);
  g += line(s.flow(1.02), dark, W * 0.6, 0.62 * depth, `filter="url(#b${W > 90 ? 24 : 8})"`);
  g += line(s.flow(-0.02), dark, W * 0.22, 0.42 * depth, `filter="url(#b${W > 90 ? 14 : 4})"`);

  // texture
  const rows = (count, fn) => {
    for (let i = 1; i < count; i++) fn(i / count, i);
  };
  const full = (filter, o) =>
    `<rect width="${w}" height="${h}" filter="url(#${filter})" opacity="${o}"/>`;
  if (texture === 'wool') g += full('woolD', 0.34) + full('woolL', 0.2);
  if (texture === 'boucle') g += full('boucleD', 0.4) + full('boucleL', 0.3) + full('woolD', 0.2);
  if (texture === 'plain') g += full('woolD', 0.1);
  if (texture === 'rib' || texture === 'fine' || texture === 'cord') {
    const step = { rib: 10, fine: 6, cord: 7.5 }[texture];
    const wd = { rib: 3, fine: 1.5, cord: 2.6 }[texture];
    const o = { rib: 0.42, fine: 0.24, cord: 0.44 }[texture];
    rows(Math.max(4, Math.round(W / step)), (t) => {
      const l = s.flow(t);
      g += line(l, deep, wd, o);
      g += line(l.map((p) => [p[0] - wd * 0.95, p[1]]), lite, wd * 0.7, o * 0.55);
    });
    g += full('woolD', 0.16);
  }
  if (texture === 'cable') {
    const cables = Math.max(1, Math.round(W / 62));
    rows(Math.max(4, Math.round(W / 12)), (t) => {
      g += line(s.flow(t), deep, 2, 0.24);
    });
    const dense = densify(s, 5);
    for (let c = 0; c < cables; c++) {
      const t = (c + 0.5) / cables;
      const base = dense.flow(t);
      let acc = 0;
      const arc = base.map((p, i) => {
        if (i) acc += Math.hypot(p[0] - base[i - 1][0], p[1] - base[i - 1][1]);
        return acc;
      });
      g += line(base, deep, 38, 0.2);
      for (const ph of [0, Math.PI]) {
        const strand = base.map((p, i) => [p[0] + Math.sin(arc[i] / 13 + ph) * 10, p[1]]);
        g += line(strand, deep, 15, 0.34);
        g += line(strand, mix(color, '#fff6e6', 0.14), 10.5, 0.95);
        g += line(strand.map((p) => [p[0] - 2, p[1]]), lite, 3, 0.4);
      }
    }
    g += full('woolD', 0.24);
  }
  if (texture === 'check') {
    const cols = Math.max(2, Math.round(W / 42));
    const len = s.length;
    rows(cols * 2, (t, i) => {
      g += line(s.flow(t), i % 2 ? accent : deep, i % 2 ? 2.4 : 11, i % 2 ? 0.6 : 0.3);
    });
    const cr = Math.round(len / 21);
    rows(cr, (k, i) => {
      g += line(s.cross(k), i % 2 ? accent : deep, i % 2 ? 2.4 : 11, i % 2 ? 0.55 : 0.28);
    });
    g += full('woolD', 0.26);
  }
  if (texture === 'quilt') {
    const cr = Math.round(s.length / 58);
    rows(cr, (k) => {
      const c = s.cross(k);
      g += line(c, deep, 3, 0.55);
      g += line(c.map((p) => [p[0], p[1] + 9]), lite, 9, 0.28, 'filter="url(#b4)"');
      g += line(c.map((p) => [p[0], p[1] - 9]), dark, 12, 0.4, 'filter="url(#b4)"');
    });
  }
  if (texture === 'print') {
    const count = Math.round((W * s.length) / 720);
    for (let i = 0; i < count; i++) {
      const k = r() * (n - 1.01);
      const t = r();
      const i0 = Math.floor(k);
      const a = s.row(i0, t);
      const b = s.row(i0 + 1, t);
      const x = lerp(a[0], b[0], k - i0);
      const y = lerp(a[1], b[1], k - i0);
      const col = [accent, shade(accent, -0.3), shade(color, -0.38), shade(color, 0.4)][
        Math.floor(r() * 4)
      ];
      const q = 9 + r() * 10;
      g += `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(r() * 360)})" d="M0 0C${f(q * 0.4)} ${f(-q * 0.5)} ${f(q)} ${f(-q * 0.45)} ${f(q * 1.5)} 0C${f(q)} ${f(q * 0.45)} ${f(q * 0.4)} ${f(q * 0.5)} 0 0Z" fill="${col}" opacity=".85"/>`;
    }
    g += full('woolD', 0.12);
  }
  if (texture === 'leather') {
    for (const t of [0.18, 0.34, 0.66]) {
      const j = s.flow(t + r() * 0.05, () => (r() - 0.5) * W * 0.05);
      g += line(j, '#fff4ea', W * 0.05, 0.3 + r() * 0.16, 'filter="url(#b4)"');
    }
    g += line(s.flow(0.5), deep, W * 0.12, 0.3, 'filter="url(#b8)"');
  }
  if (texture === 'satin') {
    for (const t of [0.12, 0.3, 0.52, 0.74]) {
      g += line(s.flow(t, () => (r() - 0.5) * W * 0.05), '#fffaf0', W * 0.06, 0.34, 'filter="url(#b8)"');
      g += line(s.flow(t + 0.1), deep, W * 0.06, 0.3, 'filter="url(#b8)"');
    }
  }

  // long folds that run with the cloth
  for (let i = 0; i < folds; i++) {
    const t = (i + 0.35 + r() * 0.5) / folds;
    const a = Math.floor(lerp(foldFrom, 0.5, r() * 0.4) * n);
    const b = Math.max(a + 3, Math.ceil(foldTo * n));
    const seg = s.flow(t, () => (r() - 0.5) * 3).slice(a, b);
    if (seg.length < 2) continue;
    const big = W > 90;
    g += line(seg, deep, big ? 9 : 4, 0.4, `filter="url(#b${big ? 4 : 2})"`);
    g += line(seg.map((p) => [p[0] - (big ? 11 : 5), p[1]]), lite, big ? 7 : 3, 0.22, `filter="url(#b${big ? 4 : 2})"`);
  }

  if (under) {
    // contact shadow thrown by whatever sits above this sheet
    g += line(s.cross(0.0), deep, under, 0.55, 'filter="url(#b8)"');
  }

  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${color}"/><g clip-path="url(#${id})">${g}${extra}</g>${
    edgeFrom
      ? line(s.L.slice(Math.round(edgeFrom * n)), deep, 1.6, edge) +
        line(s.R.slice(Math.round(edgeFrom * n)), deep, 1.6, edge)
      : `<path d="${d}" fill="none" stroke="${deep}" stroke-opacity="${edge}" stroke-width="1.6"/>`
  }`;
}

/** Soft shadow of a shape on what is already painted, clipped to `clip` path. */
export const cast = (d, clip, { dx = 6, dy = 10, o = 0.4, blur = 8 } = {}) => {
  const id = nextId('s');
  return `<clipPath id="${id}"><path d="${clip}"/></clipPath><g clip-path="url(#${id})"><path d="${d}" transform="translate(${dx} ${dy})" fill="#1a0d10" opacity="${o}" filter="url(#b${blur})"/></g>`;
};
