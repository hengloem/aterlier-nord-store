// Editorial still lifes used by the journal, collections and about pages.
import { Sheet, cloth, defs, lerp, line, mix, rng, shade, spline } from './lib.mjs';
import { branch } from './backdrop.mjs';

const wrap = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${defs(w, h)}${body}<rect width="${w}" height="${h}" filter="url(#grain)" opacity=".14"/></svg>`;

const wall = (w, h, a, b, y) =>
  `<defs><linearGradient id="wl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(a, 0.2)}"/><stop offset="1" stop-color="${shade(a, -0.12)}"/></linearGradient><linearGradient id="tb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(b, 0.12)}"/><stop offset="1" stop-color="${shade(b, -0.2)}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#wl)"/>` +
  (y < h ? `<rect y="${y}" width="${w}" height="${h - y}" fill="url(#tb)"/><rect y="${y - 6}" width="${w}" height="16" fill="#1a0d10" opacity=".12" filter="url(#b8)"/>` : '');

const windowLight = (x, y, w, h, o) => {
  let s = '';
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 3; j++)
      s += `<path d="M${x + i * w} ${y + j * h}l${w - 16} ${-h * 0.18}v${h - 18}l${16 - w} ${h * 0.18}Z" fill="#fff1d2"/>`;
  return `<g opacity="${o}" filter="url(#b4)">${s}</g>`;
};

const vase = (x, y, k, col) => {
  const p = (a, b) => `${x + a * k} ${y + b * k}`;
  const d = `M${p(-26, -210)}C${p(-22, -150)} ${p(-84, -130)} ${p(-84, -66)}C${p(-84, -16)} ${p(-56, 0)} ${p(-40, 0)}L${p(40, 0)}C${p(56, 0)} ${p(84, -16)} ${p(84, -66)}C${p(84, -130)} ${p(22, -150)} ${p(26, -210)}Z`;
  const id = `vs${Math.round(x)}`;
  return `<ellipse cx="${x + 40 * k}" cy="${y}" rx="${130 * k}" ry="${15 * k}" fill="#1a0d10" opacity=".3" filter="url(#b8)"/><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${col}"/><g clip-path="url(#${id})"><ellipse cx="${x + 78 * k}" cy="${y - 60 * k}" rx="${66 * k}" ry="${120 * k}" fill="${shade(col, -0.5)}" opacity=".5" filter="url(#b14)"/><ellipse cx="${x - 40 * k}" cy="${y - 80 * k}" rx="${16 * k}" ry="${46 * k}" fill="#fff6e6" opacity=".4" filter="url(#b8)"/></g>`;
};

const W = 1600;
const H = 1200;

export const scenes = {
  // folded knits on a table
  knits() {
    let s = wall(W, H, '#d6cbb7', '#a98a66', H * 0.79) + windowLight(W * 0.08, H * 0.12, 190, 190, 0.42);
    const pile = [['#2c3a5c', 'rib'], ['#c98f55', 'boucle'], ['#9c3d22', 'rib'], ['#e4dac7', 'boucle'], ['#6c7656', 'wool'], ['#8f8b84', 'fine']];
    let y = H * 0.86;
    s += `<ellipse cx="${W * 0.6}" cy="${y + 6}" rx="${W * 0.27}" ry="26" fill="#1a0d10" opacity=".42" filter="url(#b14)"/>`;
    const r = rng(8);
    pile.forEach(([col, texture], i) => {
      const t = 92 - i * 2;
      const hw = W * 0.225 - i * 9 + (r() - 0.5) * 22;
      const cx = W * 0.6 + (r() - 0.5) * 26;
      const L = [];
      const R = [];
      for (let k = 0; k <= 14; k++) {
        const u = k / 14;
        const x = lerp(cx - hw, cx + hw, u);
        const round = Math.sin((Math.PI / 2) * Math.min(1, 0.1 + u * 9, 0.1 + (1 - u) * 9));
        L.push([x, y - t / 2 - (t / 2) * round + (r() - 0.5) * 2]);
        R.push([x, y - t / 2 + (t / 2) * round]);
      }
      const sh = new Sheet(L, R);
      s += cloth(sh, col, { w: W, h: H, texture, depth: 0.8, light: 0.2 });
      s += line(sh.flow(0.52), shade(col, -0.75), 7, 0.5, 'filter="url(#b2)"');
      s += line(sh.flow(0.62), shade(col, 0.45), 8, 0.25, 'filter="url(#b4)"');
      y -= t - 5;
    });
    const q = rng(5);
    s += branch('olive', W * 0.22, H * 0.7, 460, -78, '#76805c', q, true);
    s += branch('olive', W * 0.22, H * 0.7, 400, -112, '#687553', q, true);
    return wrap(W, H, s + vase(W * 0.22, H * 0.88, 1.15, '#cdbca2'));
  },

  // balls of yarn
  yarn() {
    const r = rng(21);
    const ball = (x, y, R, col) => {
      const id = `yb${x}`;
      let g = `<ellipse cx="${x + R * 0.18}" cy="${y + R * 0.92}" rx="${R * 1.02}" ry="${R * 0.24}" fill="#1a0d10" opacity=".42" filter="url(#b14)"/><clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${R}"/></clipPath><circle cx="${x}" cy="${y}" r="${R}" fill="${col}"/><g clip-path="url(#${id})">`;
      for (let b = 0; b < 7; b++) {
        const a = r() * 180;
        const off = (r() - 0.5) * R * 0.9;
        for (let i = -7; i <= 7; i++) {
          const v = off + i * 13;
          const p = `M${-R * 1.1} ${v}Q0 ${v - R * 0.34} ${R * 1.1} ${v}`;
          g += `<g transform="translate(${x} ${y}) rotate(${a})" fill="none"><path d="${p}" stroke="${shade(col, -0.5)}" stroke-width="13.5"/><path d="${p}" stroke="${shade(col, (r() - 0.4) * 0.16)}" stroke-width="10.5"/><path d="${p}" stroke="${shade(col, 0.35)}" stroke-width="2.4" opacity=".5" stroke-dasharray="7 6"/></g>`;
        }
      }
      return g + `<circle cx="${x + R * 0.5}" cy="${y + R * 0.5}" r="${R * 0.86}" fill="#1a0d10" opacity=".34" filter="url(#b40)"/><circle cx="${x - R * 0.42}" cy="${y - R * 0.45}" r="${R * 0.4}" fill="#fff3dc" opacity=".26" filter="url(#b24)"/></g>`;
    };
    let s = wall(W, H, '#c9bfae', '#c9bfae', H);
    s += ball(1180, 420, 270, '#6c7656') + ball(470, 470, 300, '#9c3d22') + ball(860, 800, 330, '#d9c8a8');
    s += ball(1390, 890, 210, '#2c3a5c') + ball(250, 960, 200, '#c98f55');
    const tail = [[1090, 1080], [1010, 1150], [760, 1130], [560, 1165], [420, 1120], [380, 1210]];
    s += line(tail, shade('#d9c8a8', -0.35), 15, 1) + line(tail, '#d9c8a8', 11, 1);
    return wrap(W, H, s);
  },

  // pinned fabric swatches
  swatches() {
    let s = `<rect width="${W}" height="${H}" fill="#ded6c8"/>`;
    const list = [
      [120, 110, 380, 440, -4, '#a3171b', 'wool'],
      [540, 70, 330, 400, 3, '#4a4744', 'check', '#a59f92'],
      [900, 120, 360, 360, -2, '#6c7656', 'cord'],
      [1230, 60, 300, 460, 4, '#e6dcc9', 'cable'],
      [80, 600, 350, 480, 3, '#2c3a5c', 'rib'],
      [470, 530, 400, 420, -3, '#c9985a', 'boucle'],
      [910, 540, 330, 470, 2, '#8a4a2c', 'leather'],
      [1250, 580, 320, 420, -4, '#cbb08a', 'satin'],
    ];
    list.forEach(([x, y, a, b, deg, col, texture, accent], i) => {
      const sh = new Sheet([[x, y], [x + 3, y + b / 2], [x, y + b]], [[x + a, y], [x + a - 3, y + b / 2], [x + a, y + b]]);
      const px = x + a / 2;
      s += `<path d="${sh.path()}" fill="#1a0d10" opacity=".34" transform="translate(9 15) rotate(${deg} ${px} ${y + b / 2})" filter="url(#b14)"/>`;
      s += `<g transform="rotate(${deg} ${px} ${y + b / 2})">${cloth(sh, col, { w: W, h: H, texture, accent: accent ?? shade(col, 0.35), depth: 0.5, seed: i + 2 })}<circle cx="${px + 3}" cy="${y + 31}" r="10" fill="#1a0d10" opacity=".4"/><circle cx="${px}" cy="${y + 26}" r="9" fill="#c7a35c"/><circle cx="${px - 3}" cy="${y + 23}" r="3" fill="#fff6d8"/></g>`;
    });
    return wrap(W, H, s);
  },

  // layered hills over still water
  fjord() {
    const r = rng(33);
    const shore = H * 0.66;
    let s = `<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8d2c6"/><stop offset=".5" stop-color="#efe2cb"/><stop offset="1" stop-color="#c9c6bb"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#sk)"/><circle cx="${W * 0.7}" cy="${H * 0.27}" r="190" fill="#fbeed0" opacity=".5" filter="url(#b40)"/><circle cx="${W * 0.7}" cy="${H * 0.27}" r="66" fill="#f8ecd2"/>`;
    ['#c3c3b8', '#a7aca3', '#838d87', '#5f6d69', '#3e4d4c'].forEach((col, i) => {
      const base = lerp(H * 0.4, shore - 26, i / 4);
      const amp = lerp(150, 46, i / 4);
      const ph = r() * 9;
      const pts = Array.from({ length: 17 }, (_, k) => [(k / 16) * (W + 80) - 40, base - amp * (0.5 + 0.5 * Math.sin(k * 0.72 + ph)) - r() * amp * 0.34]);
      s += `<path d="${spline(pts)}L${W + 40} ${shore}L-40 ${shore}Z" fill="${col}"/><rect y="${shore - 70}" width="${W}" height="70" fill="#efe6d4" opacity="${0.34 - i * 0.06}" filter="url(#b24)"/>`;
      if (i === 4)
        for (let k = 0; k < 90; k++) {
          const q = 16 + r() * 34;
          s += `<path d="M${r() * W} ${shore - 12 - r() * 26 - q}l${q * 0.22} ${q}h${-q * 0.44}Z" fill="${mix(col, '#1c2626', r() * 0.6)}"/>`;
        }
    });
    s += `<rect y="${shore}" width="${W}" height="${H - shore}" fill="#a9ada2"/><rect y="${shore}" width="${W}" height="120" fill="#3e4d4c" opacity=".55" filter="url(#b24)"/>`;
    for (let i = 0; i < 90; i++)
      s += `<path d="M${r() * W} ${shore + 10 + r() ** 1.4 * (H - shore)}h${40 + r() * 230}" stroke="${r() > 0.5 ? '#efe6d4' : '#6f7b76'}" stroke-width="${1 + r() * 3}" opacity="${0.16 + r() * 0.3}"/>`;
    return wrap(W, H, s);
  },

  // window light, plant and rolls of cloth
  studio() {
    let s = wall(W, H, '#cfc3b2', '#9c7f62', H * 0.8) + windowLight(W * 0.36, H * 0.16, 230, 210, 0.55);
    const r = rng(3);
    const px = W * 0.8;
    s += branch('ficus', px, H * 0.72, 600, -96, '#66735a', r, true) + branch('ficus', px, H * 0.72, 520, -58, '#58684f', r, true);
    s += branch('ficus', px, H * 0.72, 500, -128, '#74805f', r, true) + vase(px, H * 0.93, 1.6, '#8a4a2c');
    [['#9c3d22', 'wool'], ['#e0d4bd', 'boucle'], ['#2c3a5c', 'rib'], ['#c9985a', 'wool']].forEach(([col, texture], i) => {
      const x = 150 + i * 122;
      const top = H * (0.24 + (i % 2) * 0.09);
      const sh = new Sheet([[x + 34, top], [x + 16, H * 0.55], [x, H * 0.92]], [[x + 128, top], [x + 118, H * 0.55], [x + 110, H * 0.92]], { hem: 26, top: -22 });
      s += `<path d="${sh.path()}" fill="#1a0d10" opacity=".34" transform="translate(26 8)" filter="url(#b14)"/>${cloth(sh, col, { w: W, h: H, texture, depth: 1.15, light: 0.28 })}`;
      for (const [rx, ry, f] of [[47, 15, shade(col, -0.18)], [29, 9, shade(col, -0.42)], [13, 4.4, '#d9c8a8']])
        s += `<ellipse cx="${x + 81}" cy="${top + 1}" rx="${rx}" ry="${ry}" fill="${f}"/>`;
    });
    return wrap(W, H, s);
  },

  // pressed specimens on paper
  herbarium() {
    const r = rng(17);
    let s = `<rect width="${W}" height="${H}" fill="#8f9482"/><rect x="${W * 0.2 + 12}" y="${H * 0.08 + 18}" width="${W * 0.6}" height="${H * 0.84}" fill="#1a0d10" opacity=".4" filter="url(#b24)"/><rect x="${W * 0.2}" y="${H * 0.08}" width="${W * 0.6}" height="${H * 0.84}" fill="#efe7d6"/>`;
    for (const [kind, x, a, col, l] of [['fern', 0.36, -84, '#5f7253', 760], ['eucalyptus', 0.53, -92, '#7f9081', 720], ['autumn', 0.68, -86, '#b0672c', 680]])
      s += `${branch(kind, W * x, H * 0.84, l, a, col, r, true)}<rect x="${W * x - 34}" y="${H * 0.79}" width="68" height="20" fill="#e2d3ae" opacity=".9" transform="rotate(-4 ${W * x} ${H * 0.79})"/>`;
    return wrap(W, H, s);
  },
};
