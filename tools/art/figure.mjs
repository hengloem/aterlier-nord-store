// Parametric fashion figures. One body, many poses, garments and hairstyles.
import { Sheet, cast, cloth, defs, lerp, limb, line, mix, nextId, rng, shade, smooth, spline, symmetric, warp } from './lib.mjs';

export const W = 800;
export const H = 1400;
const CX = 400;

/* ---------- poses ---------- */
// arm: [shoulder, elbow, wrist] as x,y. "over" arms are painted last.
const POSES = {
  relaxed: {
    hip: 12,
    tilt: -2,
    turn: 0.35,
    l: { j: [[315, 308], [280, 484], [290, 650]], hand: 96 },
    r: { j: [[485, 308], [522, 482], [526, 650]], hand: 86 },
  },
  pocket: {
    hip: -14,
    tilt: 3,
    turn: -0.45,
    l: { j: [[315, 308], [262, 476], [316, 626]], hand: 60, hidden: true },
    r: { j: [[485, 308], [524, 486], [532, 654]], hand: 88 },
  },
  elbow: {
    hip: 14,
    tilt: -4,
    turn: 0.5,
    l: { j: [[315, 308], [270, 478], [430, 512]], hand: 6, over: true },
    r: { j: [[485, 308], [518, 488], [512, 662]], hand: 96 },
  },
  akimbo: {
    hip: 16,
    tilt: -3,
    turn: 0.55,
    l: { j: [[315, 308], [214, 448], [312, 556]], hand: 66 },
    r: { j: [[485, 308], [526, 484], [540, 652]], hand: 84 },
  },
  lapel: {
    hip: -10,
    tilt: 4,
    turn: -0.3,
    l: { j: [[315, 308], [276, 486], [286, 652]], hand: 92 },
    r: { j: [[485, 308], [540, 474], [446, 398]], hand: 208, over: true },
  },
  folded: {
    hip: 10,
    tilt: 2,
    turn: -0.5,
    l: { j: [[315, 308], [272, 470], [440, 478]], hand: -6, over: true, z: 1 },
    r: { j: [[485, 308], [528, 474], [362, 508]], hand: 184, over: true },
  },
};

const pick = (o, d) => ({ ...d, ...o });

/* ---------- head ---------- */
function hairShapes(style, color, turn, back) {
  const dk = shade(color, -0.45);
  const lt = shade(color, 0.28);
  const strands = (list, w = 2.4, o = 0.5) =>
    list.map((p, i) => line(p, i % 2 ? dk : lt, w, o)).join('');
  const blob = (pts, extra = '') => {
    const d = spline(pts, { closed: true });
    return `<path d="${d}" fill="${color}"/>${extra}`;
  };
  const t = turn * 8;
  const r = rng(11);
  let bk = '';
  let fr = '';

  const cap = (vol = 0) =>
    blob([
      [-46 - vol, 6], [-52 - vol, -26], [-38 - vol, -64], [0, -82 - vol], [40 + vol, -64], [52 + vol, -26], [46 + vol, 6],
      [40, 14], [0, 22], [-40, 14],
    ]);
  // fringe swept from a parting
  const sweep = (part, low = -8) => {
    const p = part * 26;
    const d =
      spline([[p, -70], [p - 18, -50], [-38, -34], [-49, low], [-53, -26], [-42, -64], [-10, -84], [p, -80]], { closed: true });
    const e =
      spline([[p, -72], [p + 12, -52], [34, -38], [48, low], [53, -26], [42, -64], [14, -84], [p, -80]], { closed: true });
    return (
      `<path d="${d}" fill="${color}"/><path d="${e}" fill="${color}"/>` +
      strands([
        [[p, -74], [p - 22, -56], [-44, -26]],
        [[p - 2, -78], [p - 28, -64], [-48, -34]],
        [[p, -74], [p + 20, -58], [44, -28]],
        [[p + 2, -79], [p + 26, -66], [48, -36]],
      ])
    );
  };

  if (style === 'afro') {
    const curls = (count, rx, ry, cy, keep = () => true) => {
      let q = '';
      for (let i = 0; i < count; i++) {
        const a = r() * Math.PI * 2;
        const k = Math.sqrt(r());
        const x = Math.cos(a) * rx * k;
        const y = cy + Math.sin(a) * ry * k;
        if (!keep(x, y)) continue;
        const z = 5 + r() * 4;
        const lit = r() < 0.5 - x / 260 - (y - cy) / 300;
        q += `<path d="M${(x - z).toFixed(1)} ${y.toFixed(1)}a${z.toFixed(1)} ${z.toFixed(1)} 0 1 1 ${z.toFixed(1)} ${z.toFixed(1)}" fill="none" stroke="${lit ? lt : dk}" stroke-width="2.2" opacity="${lit ? 0.3 : 0.42}"/>`;
      }
      return q;
    };
    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * Math.PI * 2;
      bk += `<circle cx="${(Math.cos(a) * 82).toFixed(1)}" cy="${(-28 + Math.sin(a) * 74).toFixed(1)}" r="${(15 + r() * 5).toFixed(1)}" fill="${color}"/>`;
    }
    bk += `<ellipse cx="0" cy="-28" rx="86" ry="78" fill="${color}"/>`;
    bk += curls(420, 94, 86, -28);
    fr += blob([[-47, 4], [-56, -30], [-36, -66], [0, -76], [36, -66], [56, -30], [47, 4], [41, -24], [22, -44], [0, -49], [-22, -44], [-41, -24]]);
    fr += curls(150, 60, 40, -44, (x, y) => (x / 40) ** 2 + ((y - 2) / 46) ** 2 > 1.25);
  } else if (style === 'bob') {
    bk += blob([[-50, 62], [-62, 20], [-56, -42], [-28, -80], [4, -88], [36, -78], [58, -40], [64, 20], [52, 64], [30, 70], [0, 40], [-30, 70]]);
    fr += sweep(0.5, 6);
    fr += blob([[-46, -26], [-58, 6], [-56, 50], [-46, 70], [-37, 52], [-42, 20], [-41, -12]]);
    fr += blob([[46, -26], [60, 6], [58, 50], [48, 72], [38, 52], [43, 20], [42, -12]]);
    fr += strands([[[-50, -20], [-52, 20], [-47, 62]], [[-46, -10], [-46, 24], [-43, 58]], [[50, -20], [54, 20], [49, 64]], [[46, -10], [47, 24], [44, 58]]]);
  } else if (style === 'long') {
    bk += blob([[-54, 190], [-70, 110], [-60, 20], [-58, -40], [-28, -82], [4, -90], [36, -80], [60, -40], [64, 20], [74, 110], [60, 196], [20, 176], [-16, 178]]);
    for (let i = 0; i < 14; i++) {
      const x = -58 + i * 9;
      bk += line([[x * 0.8, -30], [x * 1.05, 60], [x * 1.05 + 4, 180]], i % 2 ? dk : lt, 2.4, 0.4);
    }
    fr += sweep(-0.4, 14);
    fr += blob([[-45, -30], [-58, 16], [-64, 90], [-58, 180], [-40, 196], [-34, 130], [-43, 60], [-42, -4]]);
    fr += blob([[45, -30], [57, 10], [52, 50], [47, 60], [42, 20], [42, -10]]);
    fr += strands([[[-48, -10], [-56, 70], [-48, 180]], [[-44, 0], [-50, 80], [-42, 170]], [[-52, 10], [-60, 90], [-54, 176]], [[49, -14], [51, 20], [49, 48]]]);
  } else if (style === 'wave') {
    bk += blob([[-60, 118], [-84, 74], [-70, 24], [-68, -34], [-34, -80], [4, -90], [40, -78], [68, -34], [74, 24], [86, 78], [64, 122], [28, 104], [0, 60], [-28, 102]]);
    for (let i = 0; i < 16; i++) {
      const x = -66 + i * 9;
      bk += line([[x * 0.6, -50], [x * 0.96, 4], [x * 0.98 + 4, 52], [x * 1.02, 104]], i % 2 ? dk : lt, 2.6, 0.45);
    }
    fr += sweep(0.3, 10);
    fr += blob([[-45, -30], [-64, 4], [-56, 40], [-74, 78], [-60, 118], [-40, 100], [-45, 60], [-40, 20], [-41, -8]]);
    fr += blob([[45, -30], [66, 4], [57, 42], [76, 80], [62, 122], [42, 102], [46, 60], [41, 20], [42, -8]]);
    fr += strands([[[-50, -10], [-54, 30], [-60, 74], [-52, 108]], [[-44, 4], [-49, 44], [-52, 88]], [[50, -10], [55, 30], [62, 76], [54, 112]], [[45, 4], [50, 46], [53, 92]]]);
  } else if (style === 'crop') {
    bk += cap(2);
    fr += blob([[-46, -8], [-55, -36], [-44, -72], [-14, -92], [22, -92], [50, -70], [56, -36], [47, -8], [43, -30], [30, -42], [6, -40], [-14, -50], [-34, -42], [-42, -28]]);
    fr += strands([
      [[-40, -44], [-28, -72], [-4, -84]], [[-26, -48], [-10, -72], [16, -84]], [[-8, -48], [10, -70], [32, -78]],
      [[10, -44], [26, -62], [44, -62]], [[28, -44], [40, -54], [50, -46]], [[-46, -28], [-46, -50], [-34, -70]],
    ], 3, 0.55);
  } else if (style === 'bun') {
    bk += `<ellipse cx="${-t * 2}" cy="-104" rx="29" ry="26" fill="${color}"/>`;
    bk += [0.5, 0.75, 1].map((k) => `<ellipse cx="${-t * 2}" cy="-104" rx="${26 * k}" ry="${23 * k}" fill="none" stroke="${k === 0.75 ? lt : dk}" stroke-width="2.4" opacity=".5"/>`).join('');
    bk += cap(0);
    fr += blob([[-45, 0], [-53, -34], [-36, -72], [0, -86], [36, -72], [53, -34], [45, 0], [40, -28], [22, -48], [0, -53], [-22, -48], [-40, -28]]);
    fr += strands([
      [[-42, -26], [-30, -60], [-6, -82]], [[-24, -46], [-14, -66], [-2, -82]], [[0, -52], [0, -68], [0, -82]],
      [[24, -46], [14, -66], [2, -82]], [[42, -26], [30, -60], [6, -82]],
    ]);
  }
  if (back) {
    // seen from behind: hair covers the whole head
    const base = { afro: '', crop: '', bun: '' }[style];
    const full = blob([[-46, 30], [-54, -26], [-38, -70], [0, -88], [38, -70], [54, -26], [46, 30], [24, 52], [0, 56], [-24, 52]]);
    const lines = [-36, -24, -12, 0, 12, 24, 36].map((x, i) => line([[x * 0.4, -82], [x * 1.25, -30], [x * 0.9, 42]], i % 2 ? dk : lt, 2.6, 0.45)).join('');
    return { bk: '', fr: (base ?? '') + (style === 'afro' || style === 'bob' || style === 'long' || style === 'wave' ? bk + (style === 'bob' ? [-40, -26, -13, 0, 13, 26, 40].map((x, i) => line([[x * 0.4, -80], [x * 1.25, -20], [x * 1.15, 44]], i % 2 ? dk : lt, 2.6, 0.45)).join('') : '') : full + lines + (style === 'bun' ? bk.split('<path')[0] : '')) };
  }
  return { bk, fr };
}

function face(skin, lips, turn, brow) {
  const dk = shade(skin, -0.42);
  const deep = shade(skin, -0.72);
  const t = turn * 13;
  const jaw = turn * 6;
  const outline = [[-46, -22], [-46, 8], [-38 + jaw * 0.6, 38], [-18 + jaw, 59], [jaw * 1.2, 65], [18 + jaw, 59], [38 + jaw * 0.6, 38], [46, 8], [46, -22], [30, -62], [0, -72], [-30, -62]];
  const d = spline(outline, { closed: true });
  let s = '';
  // ear
  const ex = turn > 0 ? -46 : 46;
  s += `<ellipse cx="${ex}" cy="8" rx="8" ry="14" fill="${shade(skin, -0.12)}"/>`;
  s += `<path d="${d}" fill="${skin}"/>`;
  s += `<clipPath id="face"><path d="${d}"/></clipPath><g clip-path="url(#face)">`;
  s += line([[turn > 0 ? -48 : 48, -50], [turn > 0 ? -44 : 44, 20], [turn > 0 ? -18 : 18, 62]], dk, 26, 0.5, 'filter="url(#hb)"');
  s += line([[-30, -52], [0, -60], [30, -52]], dk, 18, 0.45, 'filter="url(#hb)"');
  s += `<ellipse cx="${t - 24}" cy="24" rx="12" ry="8" fill="${mix(skin, '#c4472f', 0.45)}" opacity=".32" filter="url(#hb)"/>`;
  s += `<ellipse cx="${t + 24}" cy="24" rx="12" ry="8" fill="${mix(skin, '#c4472f', 0.45)}" opacity=".32" filter="url(#hb)"/>`;
  s += '</g>';
  // eyes
  for (const sd of [-1, 1]) {
    const near = sd * turn < 0 ? 1 : 1 - Math.abs(turn) * 0.24;
    const x = t + sd * 19.5 * (sd * turn > 0 ? 1 - Math.abs(turn) * 0.16 : 1);
    const w = 9.4 * near;
    s += `<path d="M${x - w} 3Q${x} ${-3.6} ${x + w} 3Q${x} 7.5 ${x - w} 3Z" fill="#f6efe8"/>`;
    s += `<circle cx="${x + turn * 2.4}" cy="1.9" r="4.2" fill="#2a1a16"/>`;
    s += `<path d="M${x - w - 1} 3.4Q${x} ${-5.4} ${x + w + 1} 2.8" fill="none" stroke="#21140f" stroke-width="3" stroke-linecap="round"/>`;
    s += `<path d="M${x - w} -4Q${x} -11 ${x + w} -4" fill="none" stroke="${dk}" stroke-width="1.6" opacity=".6"/>`;
    s += `<path d="M${x - sd * w * 1.05} -12.5Q${x + sd * w * 0.35} -20.5 ${x + sd * w * 1.35} -12" fill="none" stroke="${brow}" stroke-width="3.8" stroke-linecap="round" opacity=".88"/>`;
  }
  // nose and mouth
  const nx = t + turn * 4;
  s += line([[t + turn * 1.5 + (turn > 0 ? -3 : 3), -2], [nx + (turn > 0 ? 2 : -2), 14], [nx + (turn > 0 ? 5 : -5), 21], [nx - (turn > 0 ? 1 : -1), 25]], dk, 2.2, 0.75);
  const mx = t * 0.9 + jaw * 0.3;
  const m = 14 * (1 - Math.abs(turn) * 0.12);
  s += `<path d="M${mx - m} 40Q${mx - 5} 34 ${mx} 36.4Q${mx + 5} 34 ${mx + m} 40Q${mx} 42 ${mx - m} 40Z" fill="${shade(lips, -0.12)}"/>`;
  s += `<path d="M${mx - m} 40Q${mx} 42 ${mx + m} 40Q${mx} 52.5 ${mx - m} 40Z" fill="${lips}"/>`;
  s += line([[mx - m, 40], [mx, 41.4], [mx + m, 40]], deep, 1.4, 0.7);
  s += line([[mx - 5, 53], [mx + 5, 53]], dk, 2, 0.35);
  return s;
}

/* ---------- hands ---------- */
function hand(x, y, deg, skin, flip = 1) {
  const dk = shade(skin, -0.45);
  const a = (deg * Math.PI) / 180;
  const at = (u, v) => [x + Math.cos(a) * u - Math.sin(a) * v * flip, y + Math.sin(a) * u + Math.cos(a) * v * flip];
  const piece = (pts) => {
    const d = limb(pts.map(([u, v, w]) => [...at(u, v), w])).path();
    return `<path d="${d}" fill="${skin}" stroke="${skin}" stroke-width="3" stroke-linejoin="round"/>`;
  };
  const crease = (pts) => line(pts.map(([u, v]) => at(u, v)), dk, 1.7, 0.6);
  let s = '';
  s += piece([[4, -9, 9], [20, -16, 9], [35, -15, 7.5], [44, -12, 5]]); // thumb
  s += piece([[-8, 0, 25], [10, 0, 27], [32, 1, 29], [42, 2, 27]]);
  s += piece([[38, -9, 8.4], [56, -9, 7.8], [72, -5, 5.6]]);
  s += piece([[40, -1.5, 8.4], [60, -1, 7.8], [78, 2, 5.6]]);
  s += piece([[40, 6, 8.4], [58, 7, 7.6], [74, 8, 5.4]]);
  s += piece([[36, 13, 7.4], [50, 14, 6.6], [62, 14, 4.8]]);
  s += crease([[42, -5], [58, -5], [71, -2]]) + crease([[42, 2.5], [60, 3], [73, 5]]) + crease([[40, 10], [54, 10.5], [64, 11]]);
  s += line([at(-6, 11), at(18, 14), at(36, 15)], dk, 6, 0.28, 'filter="url(#b2)"');
  return s;
}

/* ---------- figure ---------- */
export function figure(spec) {
  const { skin = '#e6bf9f', lips = '#b4584c', back = false } = spec;
  const pose = POSES[spec.pose ?? 'relaxed'];
  const hair = pick(spec.hair, { style: 'bob', color: '#3a2219' });
  const turn = spec.turn ?? pose.turn;
  const out = [];
  const dir = back ? -1 : 1;
  const sway = (p) => [p[0] + pose.hip * smooth((p[1] - 330) / 320) * dir - pose.hip * 0.55 * smooth((p[1] - 760) / 600) * dir, p[1], ...p.slice(2)];
  const mirrorX = (p) => (back ? [W - p[0], ...p.slice(1)] : p);
  const jl = pose.l.j.map(mirrorX);
  const jr = pose.r.j.map(mirrorX);
  const c = (sheet, color, o) => cloth(sheet, color, { w: W, h: H, ...o });
  const skinOpt = { gloss: 0.25, depth: 0.55, edge: 0.18 };

  const top = spec.top;
  const outer = spec.outer;
  const legs = pick(spec.legs, { type: 'bare' });
  const paths = [];
  const add = (sheet, color, o) => {
    out.push(c(sheet, color, o));
    paths.push(sheet);
  };

  /* legs */
  const legJ = (sd, w) => {
    const s = sd < 0 ? -1 : 1;
    const x0 = CX + s * 40;
    return [
      [x0 + pose.hip * 0.9 * dir, 650, w[0]],
      [x0 + s * 6 + pose.hip * 0.7 * dir, 820, w[1]],
      [x0 + s * 8 + pose.hip * 0.4 * dir, 1000, w[2]],
      [x0 + s * 8 + pose.hip * 0.2 * dir, 1140, w[3]],
      [x0 + s * 10, 1420, w[4]],
    ];
  };
  const far = pose.hip > 0 ? 1 : -1;
  for (const sd of [far, -far]) {
    if (legs.type === 'bare' || legs.type === 'skirt') add(limb(legJ(sd, [98, 82, 58, 62, 36])), legs.skin ?? skin, { ...skinOpt, seed: 5 });
    if (legs.type === 'tights') add(limb(legJ(sd, [98, 82, 58, 62, 36])), legs.color, { texture: 'fine', gloss: 0.3, seed: 5 });
    if (legs.type === 'slim') add(limb(legJ(sd, [108, 92, 70, 68, 52])), legs.color, { folds: 2, foldFrom: 0.05, ...legs });
    if (legs.type === 'straight') add(limb(legJ(sd, [112, 104, 96, 96, 92])), legs.color, { folds: 2, ...legs });
    if (legs.type === 'wide') add(limb(legJ(sd, [118, 126, 138, 148, 166])), legs.color, { folds: 3, ...legs });
  }
  if (['slim', 'straight', 'wide'].includes(legs.type)) {
    const lt0 = 41 + { slim: 108, straight: 112, wide: 118 }[legs.type] / 2;
    const yoke = warp(symmetric([[61, 492], [68, 540], [lt0 - 7, 604], [lt0, 662], [lt0 - 4, 720]], CX, { hem: 26 }), sway);
    out.push(c(yoke, legs.color, { ...legs, folds: 0, edge: 0.05 }));
    const wb = warp(symmetric([[61, 486], [62, 504], [65, 522]], CX, { top: 8, hem: 8 }), sway);
    out.push(c(wb, legs.color, { ...legs, folds: 0, depth: 0.8 }));
    out.push(line([[CX, 524], [CX + 2, 600], [CX - 4, 690]].map(sway), shade(legs.color, -0.7), 2.4, 0.5));
    out.push(line([[CX - 64, 530], [CX - 72, 572], [CX - 90, 612]].map(sway), shade(legs.color, -0.7), 2.4, 0.5));
    out.push(line([[CX + 64, 530], [CX + 72, 572], [CX + 90, 612]].map(sway), shade(legs.color, -0.7), 2.4, 0.5));
    if (legs.belt) {
      out.push(c(wb, legs.belt, { texture: 'leather', gloss: 0.4 }));
      out.push(`<rect x="${sway([CX, 500])[0] - 13}" y="494" width="26" height="24" rx="3" fill="none" stroke="#c7a35c" stroke-width="4.5"/>`);
    }
  }
  if (legs.type === 'skirt') {
    const y = legs.hem ?? 1010;
    const fl = legs.flare ?? 60;
    const sk = warp(symmetric([[61, 492], [90, 600], [102, 700], [104 + fl * 0.6, lerp(700, y, 0.6)], [104 + fl, y]], CX, { hem: 34 }), sway);
    add(sk, legs.color, { folds: 7, foldFrom: 0.14, ...legs });
    out.push(c(warp(symmetric([[61, 486], [63, 504], [67, 522]], CX, { top: 8, hem: 8 }), sway), legs.color, { ...legs, folds: 0 }));
  }

  /* arms painted before the torso when they hang, after when they cross it */
  const sleeve = (g, layer) => {
    // widths at shoulder, mid, elbow, mid, cuff
    const e = g.ease ?? 0;
    const full = { long: 1, bracelet: 0.84, elbow: 0.52, short: 0.3, none: 0 }[g.sleeve ?? 'long'];
    return { e, full, puff: g.puff ?? 0, layer };
  };
  const armPts = (j, w) => {
    const [s, e, h] = j;
    const m = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
    return [
      [...s, w[0]],
      [...m(s, e, 0.5), w[1]],
      [...e, w[2]],
      [...m(e, h, 0.5), w[3]],
      [...h, w[4]],
    ];
  };
  let bodyClip = '';
  const drawArm = (side) => {
    const a = side < 0 ? pose.l : pose.r;
    const j = side < 0 ? jl : jr;
    const res = [];
    const hide = a.hidden;
    const wrist = j[2];
    let ang = back ? 180 - a.hand : a.hand;
    const flip = (side < 0 ? -1 : 1) * dir * (a.over ? -1 : 1);
    res.push(c(limb(armPts(j, [46, 44, 37, 34, 25])), skin, skinOpt));
    if (hide) res.push(line([[wrist[0] - 24, wrist[1] - 6], [wrist[0] + 22, wrist[1] + 8]], '#0f0a0c', 5, 0.55, 'filter="url(#b2)"'));
    if (!hide) res.push(hand(wrist[0], wrist[1], ang, spec.glove ?? skin, flip));
    for (const g of [top, outer]) {
      if (!g || g.sleeve === 'none') continue;
      const { e, full, puff } = sleeve(g);
      const pts = armPts(j, [58 + e, 56 + e, 50 + e + puff * 0.5, 47 + e + puff, 36 + e * 0.8 + (g.bell ?? 0)]);
      let use = pts;
      if (full < 1) {
        const k = full * 4;
        const i = Math.floor(k);
        const u = k - i;
        const p = pts[i];
        const q = pts[Math.min(i + 1, 4)];
        use = [...pts.slice(0, i + 1), [lerp(p[0], q[0], u), lerp(p[1], q[1], u), lerp(p[2], q[2], u) + 3]];
        if (u < 0.05) use = [...pts.slice(0, i), [p[0], p[1], p[2] + 3]];
      }
      // sleeve head: tuck a rounded cap into the shoulder seam
      const inw = side * -dir;
      const [sx, sy] = j[0];
      const capped = [[sx + inw * 22, sy - 26 - e * 0.2, 14], [sx + inw * 13, sy - 14 - e * 0.1, 34 + e * 0.4], [sx + inw * 5, sy + 6, use[0][2] - 5], ...use.slice(1)];
      const sh = limb(capped, { hem: 10 });
      res.push(cast(sh.path(), bodyClip, { dx: inw * 7, dy: 3, o: 0.34, blur: 8 }));
      res.push(c(sh, g.color, { ...g, folds: g.texture === 'leather' ? 2 : 1, seed: 9 + side, edgeFrom: 0.16 }));
      const dk = shade(g.color, -0.75);
      // creases inside the elbow
      if (full >= 0.8) {
        const [ex, ey] = j[1];
        const inward = side < 0 ? 1 : -1;
        for (const k of [-16, 0, 15]) {
          res.push(line([[ex + inward * 22 * dir, ey + k], [ex + inward * 4 * dir, ey + k * 0.6 + 5], [ex - inward * 9 * dir, ey + k * 0.4 + 2]], dk, 4, 0.3, 'filter="url(#b2)"'));
        }
      }
      if (g.cuff) {
        const [p, q] = [use.at(-2), use.at(-1)];
        const t0 = g.cuff === 'deep' ? 0.52 : 0.72;
        const cu = limb([[lerp(p[0], q[0], t0), lerp(p[1], q[1], t0), q[2] + puff * 0.3 + 2], [lerp(p[0], q[0], 0.9), lerp(p[1], q[1], 0.9), q[2] + 1], [q[0], q[1], q[2] + 1]], { hem: 8 });
        res.push(c(cu, g.cuffColor ?? g.color, { ...g, folds: 0, texture: g.cuffTexture ?? (g.texture === 'plain' ? 'plain' : 'rib'), depth: 1.1 }));
      }
    }
    return res.join('');
  };

  const order = [
    [-1, pose.l],
    [1, pose.r],
  ];
  const under = order.filter(([, a]) => !a.over);
  const overs = order.filter(([, a]) => a.over).sort((p, q) => (p[1].z ?? 0) - (q[1].z ?? 0));

  /* neck */
  const neckTilt = pose.tilt * dir;
  const neck = new Sheet(
    [[376, 180], [377, 222], [368, 258], [326, 290]],
    [[424, 180], [423, 222], [432, 258], [474, 290]],
  );
  const neckShadow = (w, o) => {
    const id = nextId('n');
    return `<clipPath id="${id}"><path d="${neck.path()}"/></clipPath><g clip-path="url(#${id})">${line([[378, 214], [402, 234], [426, 216]], shade(skin, -0.6), w, o, 'filter="url(#b8)"')}</g>`;
  };
  const neckSvg =
    c(neck, skin, { ...skinOpt, depth: 0.7 }) +
    (back ? '' : neckShadow(22, 0.42) + line([[366, 282], [388, 292], [397, 298]], shade(skin, -0.5), 2.4, 0.4) + line([[434, 282], [414, 292], [405, 298]], shade(skin, -0.5), 2.4, 0.4));

  /* torso */
  const bodice = (g) => {
    const e = g.ease ?? 0;
    const hem = g.hem ?? 640;
    const waist = 62 + e * (g.boxy ? 1.4 : 0.75) + (g.boxy ? 16 : 0);
    const hips = 88 + e * 0.8;
    const half = [
      [g.neckW ?? 34, 254],
      [84 + e * 0.35, 284],
      [84 + e * 0.6, 350],
      [78 + e * (g.boxy ? 1.1 : 0.8), 425],
      [waist, 510],
      [Math.max(waist, (waist + hips) / 2), 575],
      [hips, 645],
    ].filter(([, y]) => y < hem - 30);
    const below = (y) => {
      const flare = g.flare ?? 10;
      return hips + flare * clampT((y - 645) / 420);
    };
    if (hem > 700) {
      for (let y = 760; y < hem - 60; y += 120) half.push([below(y), y]);
      half.push([below(hem), hem]);
    } else {
      const lastW = hem < 560 ? waist + 2 : lerp(waist, hips, clampT((hem - 510) / 135));
      half.push([lastW + (g.hemEase ?? 0), hem]);
    }
    return warp(symmetric(half, CX, { hem: g.sag ?? 22, top: back ? 4 : (g.scoop ?? 34) }), sway);
  };

  const collar = (g) => {
    const dk = shade(g.color, -0.7);
    let s = '';
    const hOpt = { ...g, folds: 0, texture: ['wool', 'plain', 'leather', 'satin', 'print', 'boucle'].includes(g.texture) ? g.texture : 'rib' };
    if (g.neck === 'turtle' || g.neck === 'mock' || g.neck === 'funnel') {
      const y0 = { turtle: 206, mock: 226, funnel: 200 }[g.neck];
      const w0 = { turtle: 31, mock: 29, funnel: 40 }[g.neck];
      const t = symmetric([[w0, y0], [w0 + 1, (y0 + 262) / 2], [w0 + 9, 268]], CX, { hem: 26, top: 14 });
      s += c(t, g.color, { ...hOpt, depth: 1.1 });
      if (g.neck === 'turtle') s += line([[CX - w0, y0 + 26], [CX, y0 + 36], [CX + w0, y0 + 26]], dk, 5, 0.35, 'filter="url(#b2)"');
    }
    if (g.neck === 'crew' || g.neck === 'boat') {
      const w0 = g.neck === 'boat' ? 58 : 37;
      const y0 = g.neck === 'boat' ? 266 : 256;
      const dp = back ? 6 : g.neck === 'boat' ? 22 : 30;
      const band = [[CX - w0, y0], [CX - w0 * 0.55, y0 + dp * 0.78], [CX, y0 + dp], [CX + w0 * 0.55, y0 + dp * 0.78], [CX + w0, y0]];
      s += line(band, g.color, 13, 1) + line(band.map(([x, y]) => [x, y + 7]), dk, 2.4, 0.5) + line(band.map(([x, y]) => [x, y - 5]), dk, 1.6, 0.4);
    }
    return s;
  };

  // opening showing what is underneath: V neck or an open coat
  const vee = (depth, w, fill) => {
    const d = spline([[CX - w, 250], [CX - w * 0.62, lerp(256, depth, 0.45)], [CX, depth]].map(sway)) + spline([[CX, depth], [CX + w * 0.62, lerp(256, depth, 0.45)], [CX + w, 250]].map(sway), { start: 'L' }) + 'Z';
    return { d, svg: `<path d="${d}" fill="${fill}"/>` };
  };

  const garment = (g, isOuter) => {
    let s = '';
    const body = bodice(g);
    const dk = shade(g.color, -0.75);
    const lt = shade(g.color, 0.4);
    if (isOuter && g.open && !back) {
      // two fronts with a gap
      const gap = g.open;
      const cut = (side) => {
        const n = body.L.length;
        const inner = body.L.map((p, i) => {
          const q = body.row(i, 0.5);
          const k = i / (n - 1);
          return [q[0] + side * (gap * (0.55 + 0.7 * k) + (i === 0 ? 14 : 0)), q[1]];
        });
        return side < 0 ? new Sheet(body.L, inner, { hem: 5 }) : new Sheet(inner, body.R, { hem: 5 });
      };
      for (const side of [-1, 1]) {
        const p = cut(side);
        s += cast(p.path(), body.path(), { dx: -side * 9, dy: 4, o: 0.5, blur: 8 });
        s += c(p, g.color, { ...g, folds: g.folds ?? 2, foldFrom: 0.35 });
      }
    } else {
      s += c(body, g.color, { folds: 3, foldFrom: 0.45, ...g });
    }
    if (g.waistFolds !== false && !back) {
      // drag lines from the bust to the waist
      for (const k of [-1, 1]) {
        s += line([[CX + k * 66, 372], [CX + k * 48, 420], [CX + k * 40, 480]].map(sway), dk, 7, 0.22, 'filter="url(#b4)"');
      }
    }
    if (!isOuter && g.neck && g.neck !== 'v' && g.neck !== 'shirt') s += '';
    const hemY = g.hem ?? 640;
    if (g.ribHem) {
      const last = body.L.length - 1;
      const a = body.L[last];
      const b = body.R[last];
      const band = new Sheet([[a[0] + 3, a[1] - 34], [a[0] + 2, a[1] - 14], [a[0] + 5, a[1] + 6]], [[b[0] - 3, b[1] - 34], [b[0] - 2, b[1] - 14], [b[0] - 5, b[1] + 6]], { hem: 24, top: 22 });
      s += c(band, g.color, { ...g, texture: 'rib', folds: 0, depth: 1.1 });
    }
    if (g.buttons && !back) {
      const [from, to, count] = g.buttons;
      const bx = g.open ? -g.open - 16 : g.double ? -30 : 0;
      for (let i = 0; i < count; i++) {
        const y = lerp(from, to, i / Math.max(1, count - 1));
        for (const m of g.double ? [-1, 1] : [1]) {
          const [x, yy] = sway([CX + bx * m, y]);
          s += `<circle cx="${x + 1.5}" cy="${yy + 2.5}" r="7.4" fill="#1a0d10" opacity=".4"/><circle cx="${x}" cy="${yy}" r="6.8" fill="${g.buttonColor ?? shade(g.color, -0.45)}"/><circle cx="${x - 1.4}" cy="${yy - 1.6}" r="3.6" fill="${shade(g.buttonColor ?? g.color, 0.22)}" opacity=".5"/>`;
        }
      }
    }
    if (g.placket && !back) s += line([[CX + (g.double ? 48 : 13), g.placketFrom ?? 300], [CX + (g.double ? 48 : 13), 480], [CX + (g.double ? 50 : 14), hemY + 8]].map(sway), dk, 2.4, 0.5);
    if (back) s += line([[CX, 290], [CX, 500], [CX, hemY + 6]].map(sway), dk, 2, isOuter ? 0.45 : 0.12);
    if (g.pockets && !back) {
      for (const k of [-1, 1]) {
        const y = g.pockets.y ?? 590;
        const x = g.pockets.x ?? 62;
        if (g.pockets.type === 'patch') {
          const q = [[CX + k * (x - 28), y], [CX + k * (x + 26), y - 2], [CX + k * (x + 28), y + 72], [CX + k * (x - 28), y + 74]].map(sway);
          const flap = k < 0 ? new Sheet([q[1], q[2]], [q[0], q[3]]) : new Sheet([q[0], q[3]], [q[1], q[2]]);
          s += cast(flap.path(), body.path(), { dx: 3, dy: 7, o: 0.4, blur: 4 });
          s += c(flap, g.color, { ...g, folds: 0, depth: 0.5 }) + line([q[0], q[1]], dk, 3.4, 0.45) + line([[q[0][0], q[0][1] + 11], [q[1][0], q[1][1] + 11]], dk, 1.6, 0.35, 'stroke-dasharray="6 5"');
        } else {
          s += line([[CX + k * (x - 24), y + 12], [CX + k * (x + 26), y - 8]].map(sway), dk, 11, 0.5) + line([[CX + k * (x - 24), y + 10], [CX + k * (x + 26), y - 10]].map(sway), g.color, 7, 1) + line([[CX + k * (x - 24), y + 5], [CX + k * (x + 26), y - 15]].map(sway), lt, 1.6, 0.5);
        }
      }
    }
    if (g.belt) {
      const y = 508;
      const w = 62 + (g.ease ?? 0) * 0.8;
      const b = warp(symmetric([[w, y - 16], [w - 1, y], [w + 1, y + 16]], CX, { hem: 12, top: 12 }), sway);
      s += cast(b.path(), body.path(), { dy: 9, dx: 0, o: 0.5 });
      s += c(b, g.belt, { texture: g.beltTexture ?? g.texture, depth: 0.9, gloss: 0.4 });
      if (!back) {
        const [kx, ky] = sway([CX - 10, y + 2]);
        for (const [dx, l, wd] of [[-14, 150, 22], [10, 118, 22]]) s += c(limb([[kx, ky, wd - 4], [kx + dx * 0.7, ky + l * 0.5, wd], [kx + dx, ky + l, wd + 2]]), g.belt, { texture: g.beltTexture ?? g.texture, depth: 1 });
        s += c(limb([[kx - 17, ky - 12, 24], [kx, ky, 28], [kx + 17, ky + 12, 24]]), g.belt, { texture: g.beltTexture ?? g.texture });
      }
    }
    if (g.seams && !back) for (const k of [-1, 1]) s += line([[CX + k * 44, 300], [CX + k * 40, 420], [CX + k * 32, 510], [CX + k * 46, 640], [CX + k * 52, hemY]].map(sway), dk, 2.2, 0.42);
    return s;
  };

  const lapels = (g) => {
    if (back || !g.lapel) return '';
    const dk = shade(g.color, -0.75);
    const dep = g.lapel.depth ?? 440;
    const w = g.lapel.width ?? 58;
    const x0 = g.open ? g.open * 0.6 : 0;
    let s = '';
    for (const k of [-1, 1]) {
      const pts = [
        [CX + k * 27, 226], [CX + k * 44, 246], [CX + k * (w + 4), 300],
        [CX + k * (w + 10), 322], [CX + k * (w - 12), 332], [CX + k * (w + 6), 350],
        [CX + k * 34, lerp(350, dep, 0.55)], [CX + k * x0, dep],
        [CX + k * (x0 + 6), lerp(300, dep, 0.45)], [CX + k * 22, 270],
      ].map(sway);
      const d = `M${pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z`;
      const id = `lp${k < 0 ? 'l' : 'r'}${Math.abs(dep)}`;
      s += `<path d="${d}" fill="#1a0d10" opacity=".42" transform="translate(${k * 4} 8)" filter="url(#b4)"/>`;
      s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${shade(g.color, k < 0 ? 0.05 : -0.05)}" stroke="${g.color}" stroke-width="4" stroke-linejoin="round"/>`;
      s += `<g clip-path="url(#${id})">${['wool', 'boucle'].includes(g.texture) ? `<rect width="${W}" height="${H}" filter="url(#woolD)" opacity=".34"/><rect width="${W}" height="${H}" filter="url(#woolL)" opacity=".2"/>` : ''}${line([pts[7], pts[8], pts[9]], dk, 16, 0.35, 'filter="url(#b8)"')}</g>`;
      s += `<path d="${d}" fill="none" stroke="${dk}" stroke-width="2" stroke-linejoin="round" opacity=".55"/>`;
    }
    return s;
  };

  const shirtCollar = (g) => {
    if (back) return c(symmetric([[33, 224], [35, 240], [44, 262]], CX, { hem: -8 }), g.color, { ...g, folds: 0 });
    const dk = shade(g.color, -0.7);
    let s = '';
    for (const k of [-1, 1]) {
      const pts = [[CX + k * 28, 222], [CX + k * 40, 240], [CX + k * 50, 268], [CX + k * 34, 304], [CX + k * 5, 274], [CX + k * 14, 256]];
      const d = `M${pts.map((p) => p.join(' ')).join('L')}Z`;
      s += `<path d="${d}" fill="#1a0d10" opacity=".35" transform="translate(${k * 2} 6)" filter="url(#b4)"/><path d="${d}" fill="${shade(g.color, 0.08)}" stroke="${shade(g.color, 0.08)}" stroke-width="4" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${dk}" stroke-width="1.8" stroke-linejoin="round" opacity=".5"/>`;
    }
    return s;
  };

  /* ---------- assemble ---------- */
  // hanging arms go behind an outer-less torso and in front of nothing
  const hs = hairShapes(hair.style, hair.color, turn, back);
  const headT = `translate(${CX + (back ? 0 : turn * 5)} 150) rotate(${neckTilt} 0 60) scale(1.14)`;
  const headDefs = `<defs><filter id="hb" filterUnits="userSpaceOnUse" x="-120" y="-140" width="240" height="400"><feGaussianBlur stdDeviation="7"/></filter></defs>`;
  const parts = [];
  if (!back) parts.push(`<g transform="${headT}">${hs.bk}</g>`);
  parts.push(out.splice(0).join(''));
  parts.push(neckSvg);

  if (top) {
    parts.push(garment(top, false));
    if (!back && (top.neck === 'v' || top.neck === 'shirt')) {
      const v = vee(top.vDepth ?? 330, 36, shade(skin, -0.06));
      parts.push(v.svg);
      const edge = v.d.slice(0, -1); // left open, so no line crosses the throat
      parts.push(`<path d="${edge}" fill="none" stroke="${shade(top.color, -0.3)}" stroke-width="9" stroke-linejoin="round"/><path d="${edge}" fill="none" stroke="${top.color}" stroke-width="6" stroke-linejoin="round"/>`);
      parts.push(c(new Sheet([[377, 200], [374, 235], [368, 252]], [[423, 200], [426, 235], [432, 252]]), skin, { ...skinOpt, depth: 0.7, edge: 0 }));
      parts.push(neckShadow(20, 0.4));
    }
  }
  if (outer) {
    if (top) parts.push(collar(top));
    if (top?.neck === 'shirt') parts.push(shirtCollar(top));
    parts.push(garment(outer, true));
    parts.push(lapels(outer));
    if (outer.neck) parts.push(collar(outer));
  } else if (top) {
    parts.push(collar(top));
    if (top.neck === 'shirt') parts.push(shirtCollar(top));
  }
  // arms: shoulders sit on top of the torso so the sleeve head reads
  bodyClip = bodice(outer ?? top).path();
  for (const [sd] of under) parts.push(drawArm(sd));
  for (const [sd] of overs) parts.push(back ? '' : `<g>${drawArm(sd)}</g>`);
  if (back) for (const [sd] of overs) parts.unshift(drawArm(sd));

  if (spec.scarf && !back) {
    const k = spec.scarf;
    parts.push(c(limb([[432, 262, 58], [446, 400, 70], [440, 560, 76], [448, 700, 80]], { hem: 8 }), k.color, { texture: 'check', ...k }));
    parts.push(c(new Sheet([[352, 214], [334, 246], [342, 292]], [[448, 214], [468, 246], [456, 292]], { hem: 44, top: 20 }), k.color, { texture: 'check', ...k, folds: 0 }));
    parts.push(line([[348, 240], [400, 268], [454, 240]], shade(k.color, -0.7), 9, 0.4, 'filter="url(#b4)"'));
  }
  if (spec.bag && !back) {
    const j = jr[2];
    const [bx, by] = [j[0] + 6, j[1] + 52];
    parts.push(line([[bx - 34, by + 60], [bx - 16, by - 4], [bx + 14, by - 4], [bx + 34, by + 60]], shade(spec.bag, -0.25), 7, 1));
    parts.push(c(symmetric([[52, by + 52], [62, by + 110], [66, by + 170]], bx, { hem: 10 }), spec.bag, { texture: 'leather', gloss: 0.4 }));
  }

  parts.push(`<g transform="${headT}">${back ? '' : face(skin, lips, turn, shade(hair.color, -0.2))}${hs.fr}</g>`);
  if (hair.style === 'long' && !back) parts.push('');

  return headDefs + parts.join('');
}

const clampT = (t) => Math.min(1, Math.max(0, t));

export const figureSvg = (spec) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${defs(W, H)}${figure(spec)}</svg>`;
