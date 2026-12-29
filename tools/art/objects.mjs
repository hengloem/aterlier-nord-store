// Accessories, drawn as cut-outs like the figures.
import { Sheet, cast, cloth, defs, limb, line, rng, shade, symmetric } from './lib.mjs';

const W = 800;
const H = 1000;
const c = (s, col, o) => cloth(s, col, { w: W, h: H, ...o });
const floor = (cx, cy, rx) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="26" fill="#1a0d10" opacity=".34" filter="url(#b14)"/>`;

const objects = {
  bag({ color, metal = '#c7a35c' }) {
    const strap = [[262, 470], [250, 250], [400, 118], [550, 250], [538, 470]];
    let s = floor(400, 868, 250);
    s += line(strap, shade(color, -0.42), 24, 1) + line(strap, shade(color, 0.12), 5, 0.55);
    const body = symmetric([[148, 440], [186, 560], [214, 700], [212, 820], [176, 868]], 400, { hem: 14, top: -10 });
    s += c(body, color, { texture: 'leather', gloss: 0.5, light: 0.26 });
    const rim = symmetric([[146, 424], [152, 448], [160, 474]], 400, { hem: 20, top: 14 });
    s += cast(rim.path(), body.path(), { dy: 14, dx: 0, o: 0.55 }) + c(rim, shade(color, -0.06), { texture: 'leather' });
    const flap = symmetric([[120, 440], [116, 520], [92, 600], [30, 652]], 400, { hem: 30, top: 14 });
    s += cast(flap.path(), body.path(), { dy: 16, dx: 6, o: 0.5, blur: 14 });
    s += c(flap, shade(color, 0.05), { texture: 'leather', gloss: 0.55 });
    s += line([[290, 455], [294, 520], [318, 590], [376, 640], [400, 646], [424, 640], [482, 590], [506, 520], [510, 455]], shade(color, 0.42), 2, 0.6, 'stroke-dasharray="9 7"');
    s += `<circle cx="400" cy="618" r="17" fill="${shade(metal, -0.4)}"/><circle cx="398" cy="615" r="15" fill="${metal}"/><circle cx="394" cy="610" r="6" fill="#fff6d8" opacity=".7"/>`;
    for (const x of [262, 538])
      s += `<circle cx="${x}" cy="464" r="15" fill="none" stroke="${shade(metal, -0.3)}" stroke-width="9"/><circle cx="${x - 1}" cy="462" r="15" fill="none" stroke="${metal}" stroke-width="6"/>`;
    return s;
  },

  scarf({ color, accent }) {
    const o = { texture: 'check', accent, folds: 4, depth: 0.9 };
    const r = rng(4);
    const fringe = (sh) => {
      let g = '';
      const n = sh.L.length - 1;
      for (let i = 0; i <= 26; i++) {
        const [x, y] = sh.row(n, i / 26);
        g += line([[x, y - 4], [x + (r() - 0.5) * 7, y + 32], [x + (r() - 0.5) * 12, y + 66 + r() * 10]], i % 3 ? shade(color, -0.12) : accent, 4.4, 0.95);
      }
      return g;
    };
    const back = limb([[470, 200, 150], [510, 420, 190], [530, 640, 204], [536, 800, 208]], { hem: 10 });
    const front = limb([[330, 210, 158], [286, 440, 204], [270, 660, 222], [270, 862, 226]], { hem: 14 });
    const loop = limb([[214, 292, 96], [300, 196, 128], [420, 168, 138], [540, 214, 126], [592, 316, 92]]);
    let s = fringe(back) + c(back, shade(color, -0.14), o);
    s += cast(front.path(), back.path(), { dx: 16, dy: 10, o: 0.5, blur: 14 }) + fringe(front) + c(front, color, o);
    for (const under of [front, back]) s += cast(loop.path(), under.path(), { dy: 24, dx: 0, o: 0.5, blur: 14 });
    return s + c(loop, shade(color, 0.04), { ...o, folds: 3 });
  },

  beanie({ color }) {
    const dome = symmetric([[26, 236], [120, 268], [190, 350], [214, 470], [212, 600]], 400, { top: -26 });
    const cuff = symmetric([[218, 560], [226, 590], [228, 680], [218, 728]], 400, { hem: 44, top: 44 });
    let s = floor(400, 742, 236) + c(dome, color, { texture: 'rib', gloss: 0.2, depth: 1.1 });
    s += cast(cuff.path(), dome.path(), { dy: -14, dx: 0, o: 0.5 });
    s += c(cuff, shade(color, 0.05), { texture: 'rib', depth: 1.1 });
    return s + `<rect x="372" y="640" width="58" height="34" rx="2" fill="#efe8da"/><path d="M382 657h38" stroke="#2b2422" stroke-width="3"/>`;
  },

  boots({ color }) {
    const boot = (dx, dy, k) => {
      const d = (p) => p.map(([x, y]) => [x + dx, y + dy]);
      const str = (p) => d(p).map((q) => q.join(' '));
      const col = shade(color, k);
      const sole = `M${str([[214, 812]])[0]}C${str([[300, 838], [500, 838], [590, 812]]).join(' ')}L${str([[590, 836], [588, 852], [300, 852], [300, 870], [214, 870]]).join('L')}Z`;
      const upper = new Sheet(
        d([[222, 360], [230, 480], [226, 600], [212, 700], [206, 780], [214, 822]]),
        d([[400, 360], [398, 480], [406, 590], [470, 680], [576, 738], [592, 822]]),
        { hem: 10, top: 18 },
      );
      const gore = new Sheet(d([[284, 400], [288, 500], [300, 590], [324, 640]]), d([[366, 400], [364, 500], [356, 590], [330, 640]]));
      let g = `<path d="${sole}" fill="#1d1614"/>`;
      g += c(upper, col, { texture: 'leather', gloss: 0.55, light: 0.34 });
      g += c(gore, shade(col, -0.5), { texture: 'fine', depth: 0.5 });
      g += line(d([[408, 600], [402, 700], [360, 790], [330, 818]]), shade(col, -0.6), 3, 0.5);
      g += line(d([[414, 604], [408, 704], [366, 794], [338, 820]]), shade(col, 0.5), 1.8, 0.45, 'stroke-dasharray="8 6"');
      g += line(d([[312, 368], [310, 326], [326, 326], [328, 368]]), shade(col, -0.35), 12, 1);
      g += line(d([[470, 716], [540, 750], [580, 792]]), '#fff4e6', 13, 0.3, 'filter="url(#b8)"');
      return g;
    };
    return floor(410, 866, 300) + boot(64, -46, -0.26) + boot(-44, 0, 0);
  },
};

export const objectSvg = ({ type, ...o }) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${defs(W, H)}${objects[type](o)}</svg>`;
