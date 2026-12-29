// What gets drawn for each product. Slugs match src/app/core/data/products.ts.
const SKIN = { deep: '#5f3b2a', brown: '#8a5a3f', olive: '#c99470', tan: '#dcae88', fair: '#f0cdb0', rose: '#eac3a4' };
const HAIR = {
  black: '#1c1210', brown: '#3a2219', chestnut: '#6b3a20', copper: '#8a3a1a', blonde: '#d2a254', honey: '#a8703f', auburn: '#6b2c17', silver: '#a9a39b',
};
const NAVY = '#2c3a5c';
const BLACK = '#2a2628';

/** colour name -> hex, first one is the default */
export const products = {
  'wool-blend-coat': {
    colours: { lingon: '#a3171b', fjord: NAVY, barley: '#c9a26a' },
    paper: ['#d9cdb8', '#8f8a63', 'laurel'],
    look: (k) => ({ pose: 'relaxed', skin: SKIN.brown, lips: '#8c3b34', hair: { style: 'crop', color: HAIR.black }, legs: { type: 'slim', color: '#22242e' }, top: { color: '#e8dfd0', texture: 'fine', neck: 'turtle' }, outer: { color: k, texture: 'wool', ease: 14, hem: 1010, flare: 26, lapel: { depth: 470 }, buttons: [500, 600, 2], pockets: { type: 'welt', y: 640, x: 64 }, boxy: true } }),
  },
  'leather-look-dress': {
    colours: { chestnut: '#8a4a2c', black: BLACK, cocoa: '#5a3a2a' },
    paper: ['#b9a09a', '#6d5a5c', 'blossom', '#b9687c'],
    look: (k) => ({ pose: 'akimbo', skin: SKIN.fair, hair: { style: 'bob', color: HAIR.blonde }, legs: { type: 'bare' }, top: { color: k, texture: 'leather', neck: 'mock', sleeve: 'short', hem: 960, flare: 14, seams: true, gloss: 0.5 } }),
  },
  'fine-knit-turtleneck': {
    colours: { caramel: '#c98f55', oat: '#e2d6c0', fjord: NAVY },
    paper: ['#c9cfae', '#7d8a45', 'autumn'],
    look: (k) => ({ pose: 'pocket', skin: SKIN.fair, hair: { style: 'long', color: HAIR.honey }, legs: { type: 'slim', color: '#20232f', texture: 'cord' }, top: { color: k, texture: 'fine', neck: 'turtle', sleeve: 'short', hem: 560 } }),
  },
  'camel-wool-jacket': {
    colours: { camel: '#c9985a', stone: '#7b7a74', black: BLACK },
    paper: ['#b7a894', '#d18a2c', 'autumn'],
    look: (k) => ({ pose: 'lapel', skin: SKIN.deep, lips: '#8a3a3c', hair: { style: 'crop', color: '#17100e' }, legs: { type: 'straight', color: '#4a4744', texture: 'check', accent: '#8f8a80' }, top: { color: '#d8c3a0', texture: 'fine', neck: 'turtle' }, outer: { color: k, texture: 'wool', ease: 16, hem: 760, boxy: true, open: 34, lapel: { depth: 500 }, pockets: { type: 'patch', y: 610, x: 74 } } }),
  },
  'rib-knit-dress': {
    colours: { rust: '#9c3d22', fjord: NAVY, barley: '#c9a26a' },
    paper: ['#d3cab8', '#77835f', 'ficus'],
    look: (k) => ({ pose: 'elbow', skin: SKIN.rose, hair: { style: 'afro', color: HAIR.auburn }, legs: { type: 'bare' }, top: { color: k, texture: 'rib', neck: 'mock', hem: 1000, flare: 26, ease: 6, puff: 16, cuff: 'deep' } }),
  },
  'belted-wrap-coat': {
    colours: { oat: '#cdbb9d', moss: '#5d6248', black: BLACK },
    paper: ['#a9b7a4', '#3f6b54', 'fern'],
    look: (k) => ({ pose: 'relaxed', turn: -0.4, skin: SKIN.tan, hair: { style: 'wave', color: HAIR.brown }, legs: { type: 'slim', color: BLACK }, top: { color: '#efe6d6', texture: 'fine', neck: 'crew' }, outer: { color: k, texture: 'boucle', ease: 16, hem: 1060, flare: 40, lapel: { depth: 480, width: 64 }, belt: k, beltTexture: 'wool', placket: true, placketFrom: 540, double: true } }),
  },
  'quilted-liner-jacket': {
    colours: { moss: '#5f6a4c', sand: '#c6b38f', midnight: '#262b3d' },
    paper: ['#cfc8b4', '#6f7f5c', 'palm'],
    look: (k) => ({ pose: 'akimbo', skin: SKIN.brown, lips: '#8c3b34', hair: { style: 'bun', color: HAIR.black }, legs: { type: 'straight', color: '#d3c4a6', folds: 3 }, top: { color: '#f0e9db', texture: 'plain', neck: 'crew' }, outer: { color: k, texture: 'quilt', ease: 18, hem: 700, boxy: true, neck: 'mock', buttons: [320, 660, 6], pockets: { type: 'welt', y: 610, x: 70 }, gloss: 0.4 } }),
  },
  'cable-knit-jumper': {
    colours: { cream: '#e6dbc6', moss: '#6c7656', rust: '#a9492b' },
    paper: ['#c2bda4', '#66703f', 'citrus', '#dd8f2b'],
    look: (k) => ({ pose: 'relaxed', turn: 0.5, skin: SKIN.fair, hair: { style: 'bun', color: HAIR.copper }, legs: { type: 'wide', color: '#6b4a35', texture: 'cord' }, top: { color: k, texture: 'cable', neck: 'turtle', ease: 22, hem: 640, boxy: true, puff: 10, cuff: 'std', ribHem: true } }),
  },
  'longline-cardigan': {
    colours: { ash: '#8f8b84', burgundy: '#6a2130', oat: '#d3c4a8' },
    paper: ['#cdd0c4', '#6f8a80', 'eucalyptus'],
    look: (k) => ({ pose: 'pocket', turn: 0.4, skin: SKIN.olive, hair: { style: 'wave', color: HAIR.black }, legs: { type: 'slim', color: '#2a2d3a' }, top: { color: '#f1ebe0', texture: 'fine', neck: 'crew', hem: 610 }, outer: { color: k, texture: 'rib', ease: 14, hem: 900, open: 30, cuff: 'std', pockets: { type: 'patch', y: 690, x: 78 } } }),
  },
  'botanical-print-blouse': {
    colours: { sand: '#d9cbb1', forest: '#33473c' },
    accents: { sand: '#7a6146', forest: '#c7b78d' },
    paper: ['#d6cdbd', '#77805a', 'olive'],
    look: (k, a) => ({ pose: 'akimbo', turn: 0.6, skin: SKIN.deep, lips: '#8a3a3c', hair: { style: 'afro', color: '#17100e' }, legs: { type: 'slim', color: '#1f1c1f', texture: 'leather', gloss: 0.5 }, top: { color: k, accent: a, texture: 'print', neck: 'mock', ease: 14, puff: 20, cuff: 'deep', cuffTexture: 'print', hem: 560 } }),
  },
  'poplin-shirt': {
    colours: { chalk: '#efe9dd', sky: '#a9bccd', clay: '#c08a72' },
    paper: ['#c7b9a5', '#7c8463', 'laurel'],
    look: (k) => ({ pose: 'folded', skin: SKIN.olive, hair: { style: 'bun', color: HAIR.brown }, legs: { type: 'wide', color: NAVY, texture: 'wool', belt: '#5a3a2a' }, top: { color: k, texture: 'plain', neck: 'shirt', ease: 14, hem: 520, cuff: 'std', placket: true, buttons: [350, 490, 4], buttonColor: '#d8cdb8' } }),
  },
  'satin-slip-skirt': {
    colours: { champagne: '#cbb08a', moss: '#66704f', burgundy: '#6a2130' },
    paper: ['#c9b3a6', '#8a6a64', 'blossom', '#c98a86'],
    look: (k) => ({ pose: 'elbow', turn: -0.4, skin: SKIN.tan, hair: { style: 'long', color: HAIR.brown }, legs: { type: 'skirt', color: k, texture: 'satin', gloss: 0.6, hem: 1130, flare: 40, skin: SKIN.tan }, top: { color: '#3a3536', texture: 'fine', neck: 'boat', hem: 520, ease: 2 } }),
  },
  'wide-leg-wool-trousers': {
    colours: { navy: NAVY, charcoal: '#4c4a49', camel: '#bf935c' },
    paper: ['#bcc4b2', '#5d7a63', 'fern'],
    look: (k) => ({ pose: 'pocket', skin: SKIN.brown, lips: '#8c3b34', hair: { style: 'bob', color: HAIR.black }, legs: { type: 'wide', color: k, texture: 'wool', folds: 4, belt: '#3a2a22' }, top: { color: '#efe6d6', texture: 'rib', neck: 'mock', hem: 516 } }),
  },
  'corduroy-trousers': {
    colours: { tobacco: '#8d5a34', moss: '#626b4c', fjord: NAVY },
    paper: ['#d0c5a8', '#a9742f', 'autumn'],
    look: (k) => ({ pose: 'relaxed', turn: -0.3, skin: SKIN.fair, hair: { style: 'crop', color: HAIR.chestnut }, legs: { type: 'straight', color: k, texture: 'cord', belt: '#3a2a22' }, top: { color: '#d9d2c4', texture: 'boucle', neck: 'crew', ease: 14, hem: 530, boxy: true, cuff: 'std' } }),
  },
  'botanical-midi-dress': {
    colours: { forest: '#2f4238', clay: '#a8614a' },
    accents: { forest: '#c9a77a', clay: '#ecd9b8' },
    paper: ['#c4c9b8', '#6a8069', 'eucalyptus'],
    look: (k, a) => ({ pose: 'lapel', turn: 0.3, skin: SKIN.olive, hair: { style: 'wave', color: HAIR.chestnut }, legs: { type: 'bare' }, top: { color: k, accent: a, texture: 'print', neck: 'v', vDepth: 350, ease: 8, puff: 14, sleeve: 'bracelet', hem: 1110, flare: 78, folds: 6, belt: k, beltTexture: 'print' } }),
  },
  'check-overshirt': {
    colours: { bark: '#6b4a35', slate: '#59626a' },
    accents: { bark: '#d8b784', slate: '#c9c4b6' },
    paper: ['#c8bfa9', '#6b7350', 'ficus'],
    look: (k, a) => ({ pose: 'pocket', turn: -0.5, skin: SKIN.deep, lips: '#7d3a38', hair: { style: 'crop', color: '#17100e' }, legs: { type: 'straight', color: '#23273a' }, top: { color: '#efe9dd', texture: 'plain', neck: 'crew', hem: 620 }, outer: { color: k, accent: a, texture: 'check', ease: 18, hem: 690, boxy: true, open: 26, lapel: { depth: 330, width: 44 }, cuff: 'std', cuffTexture: 'check' } }),
  },
  'leather-bucket-bag': {
    colours: { tan: '#a5693c', black: '#2b2526', olive: '#5b5a3c' },
    paper: ['#d6c9b4', '#8a8a5e', 'laurel'],
    object: (k) => ({ type: 'bag', color: k }),
  },
  'checked-wool-scarf': {
    colours: { rust: '#9c3d22', slate: '#5a6268' },
    accents: { rust: '#e6d3ae', slate: '#d8cdb8' },
    paper: ['#c6ccb9', '#5f7f68', 'fern'],
    object: (k, a) => ({ type: 'scarf', color: k, accent: a }),
  },
  'ribbed-beanie': {
    colours: { moss: '#6c7656', oat: '#d3c4a8', rust: '#a9492b' },
    paper: ['#d5c6b8', '#b0672c', 'autumn'],
    object: (k) => ({ type: 'beanie', color: k }),
  },
  'chelsea-boots': {
    colours: { chestnut: '#7a4427', black: '#2b2526' },
    paper: ['#c9c2b0', '#74805f', 'olive'],
    object: (k) => ({ type: 'boots', color: k }),
  },
};

/** Fabric macro shown in the product gallery. */
export const fabricOf = (slug, k, a) => {
  const p = products[slug];
  if (p.object) return { bag: 'leather', boots: 'leather', scarf: 'check', beanie: 'rib' }[p.object(k, a).type];
  const l = p.look(k, a);
  const part = [l.outer, l.top, l.legs].find((g) => g?.color === k);
  return part.texture ?? 'plain';
};
