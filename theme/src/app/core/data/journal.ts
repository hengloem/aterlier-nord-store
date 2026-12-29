import { Article } from '../models';

const img = (name: string) => `images/editorial/${name}.webp`;

export const ARTICLES: Article[] = [
  {
    slug: 'three-layers-one-week',
    title: 'Three layers, one week',
    excerpt: 'Seven days with a turtleneck, a jumper and a coat, and nothing else to decide.',
    topic: 'Styling',
    date: '2026-10-14',
    minutes: 4,
    cover: img('knits'),
    coverAlt: 'A pile of folded jumpers beside a vase of olive branches',
    body: [
      {
        type: 'p',
        text: 'We packed three tops and wore them for a week in the kind of weather that changes its mind at lunchtime. The rule was simple: the thinnest layer stays on, everything else moves.',
      },
      { type: 'h', text: 'Start thin' },
      {
        type: 'p',
        text: 'A fine-gauge turtleneck does the quiet work. It fills the gap at the collar, it keeps heavier wool off the skin, and it still looks finished when the coat comes off.',
      },
      { type: 'product', slug: 'fine-knit-turtleneck' },
      { type: 'h', text: 'Then add weight, not bulk' },
      {
        type: 'p',
        text: 'Cables trap air, which is what keeps you warm. One heavy jumper over a thin layer beats two medium ones, and you can still bend your arms.',
      },
      {
        type: 'list',
        items: [
          'Monday to Wednesday: turtleneck and cord trousers',
          'Thursday: jumper over the turtleneck',
          'Friday: the same, plus the coat',
          'Weekend: jumper on its own',
        ],
      },
      {
        type: 'image',
        src: img('meadow'),
        alt: 'Large green leaves against a pale wall',
        caption: 'The palette for the week: oat, moss and rust.',
      },
      {
        type: 'p',
        text: 'By Sunday we had worn each piece at least four times. Nothing needed a wash, only a night on a hanger by an open window.',
      },
    ],
  },
  {
    slug: 'how-we-draw-a-leaf',
    title: 'How we draw a leaf',
    excerpt:
      'The Herbarium prints began in a phone book. We follow one fern from the forest floor to the fabric.',
    topic: 'Making',
    date: '2026-10-02',
    minutes: 6,
    cover: img('herbarium'),
    coverAlt: 'Three pressed plants taped to a sheet of cream paper',
    body: [
      {
        type: 'p',
        text: 'Every print in the Herbarium collection started as a real leaf, pressed for three weeks between the pages of an old phone book.',
      },
      { type: 'h', text: 'Pressing' },
      {
        type: 'p',
        text: 'Fern keeps its outline and loses its colour. Eucalyptus does the opposite. We collected both, and let each of them decide what kind of drawing it wanted to become.',
      },
      { type: 'h', text: 'Drawing' },
      {
        type: 'p',
        text: 'We trace the outline by hand, then redraw it with half as many lines. A print that looks good up close can turn to noise at two metres, so we pin every version to the wall and walk backwards.',
      },
      { type: 'product', slug: 'botanical-midi-dress' },
      { type: 'image', src: img('bracken'), alt: 'Fern fronds layered in soft green light' },
      {
        type: 'p',
        text: 'The final repeat holds eleven leaves. It takes about a minute to spot where it begins again, which we count as a success.',
      },
    ],
  },
  {
    slug: 'looking-after-wool',
    title: 'Looking after wool',
    excerpt:
      'Wash less, brush more, and fold instead of hanging. A short guide to keeping knitwear for years.',
    topic: 'Care',
    date: '2026-09-21',
    minutes: 3,
    cover: img('yarn'),
    coverAlt: 'Balls of yarn in rust, moss, cream and navy',
    body: [
      {
        type: 'p',
        text: 'Wool cleans itself better than most things in your wardrobe. What it needs from you is mostly patience and a bit of fresh air.',
      },
      { type: 'h', text: 'Between wears' },
      {
        type: 'list',
        items: [
          'Hang it by a window overnight',
          'Brush off dust with a soft clothes brush',
          'Give it a day of rest before you wear it again',
        ],
      },
      { type: 'h', text: 'When it does need washing' },
      {
        type: 'p',
        text: 'Use cool water and a wool detergent. Press the water through, never wring. Roll the jumper in a towel, then dry it flat and away from the radiator.',
      },
      { type: 'product', slug: 'cable-knit-jumper' },
      { type: 'h', text: 'Pilling is normal' },
      {
        type: 'p',
        text: 'Small bobbles come from friction and show up in the first few weeks. Take them off with a comb. After two or three rounds they stop coming back.',
      },
    ],
  },
  {
    slug: 'a-morning-in-the-studio',
    title: 'A morning in the studio',
    excerpt:
      'Cloth on the wall, coffee on the floor. We spend a morning where the collection is cut.',
    topic: 'Atelier',
    date: '2026-09-08',
    minutes: 5,
    cover: img('studio'),
    coverAlt: 'Rolls of cloth leaning on a wall in window light',
    body: [
      {
        type: 'p',
        text: 'The light arrives on the cutting table at half past eight. Before that, nobody makes decisions about colour.',
      },
      {
        type: 'p',
        text: 'Cloth is leaned against the wall in the order it will be cut. The heaviest rolls go first, while everyone still has the energy to lift them.',
      },
      {
        type: 'image',
        src: img('swatches'),
        alt: 'Eight fabric swatches pinned to a board',
        caption:
          'This season on one board: wool, check, cord, cable, rib, bouclé, leather and satin.',
      },
      { type: 'h', text: 'The board' },
      {
        type: 'p',
        text: 'Every fabric gets a pin and a place. If two swatches argue, one of them goes. We started this season with thirty and ended with eight.',
      },
      { type: 'product', slug: 'belted-wrap-coat' },
    ],
  },
  {
    slug: 'colours-from-the-shoreline',
    title: 'Colours from the shoreline',
    excerpt: 'Fjord blue, barley and lingon red all come from one walk along the water.',
    topic: 'Making',
    date: '2026-08-26',
    minutes: 4,
    cover: img('fjord'),
    coverAlt: 'Layered hills fading into mist above still water',
    body: [
      {
        type: 'p',
        text: 'We name colours after the place we first saw them. It helps us remember what they are supposed to feel like when the dye comes back slightly wrong.',
      },
      { type: 'h', text: 'Fjord blue' },
      {
        type: 'p',
        text: 'Not navy. There is some green in it, and it turns almost black when the sun goes behind the hills.',
      },
      { type: 'h', text: 'Barley and lingon' },
      {
        type: 'p',
        text: 'Barley is the field in late August, a week before harvest. Lingon is the berry after the first frost, when the red gets deeper.',
      },
      { type: 'product', slug: 'wool-blend-coat' },
    ],
  },
  {
    slug: 'autumn-at-the-table',
    title: 'Autumn at the table',
    excerpt: 'What we wear to dinners that start in daylight and end by the fire.',
    topic: 'Styling',
    date: '2026-08-15',
    minutes: 3,
    cover: img('ember'),
    coverAlt: 'Orange autumn leaves in warm light',
    body: [
      {
        type: 'p',
        text: 'Dinner outside in September needs two outfits in one. Something that looks right at six, and something warm to pull over it at nine.',
      },
      { type: 'product', slug: 'rib-knit-dress' },
      {
        type: 'p',
        text: 'A knit dress covers the first half. A long cardigan covers the second, and doubles as a blanket when the fire burns low.',
      },
      { type: 'product', slug: 'longline-cardigan' },
    ],
  },
];
