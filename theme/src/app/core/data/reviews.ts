import { CategoryId, Product } from '../models';

export interface Review {
  name: string;
  date: string;
  rating: number;
  text: string;
}

/** Sample reviews for the demo. Load real ones per product from your backend. */
const SAMPLES: Record<CategoryId, Review[]> = {
  outerwear: [
    {
      name: 'Sample customer A',
      date: '2026-10-20',
      rating: 5,
      text: 'Heavy in a good way. I wear it over a thick jumper and the shoulders still sit where they should.',
    },
    {
      name: 'Sample customer B',
      date: '2026-10-11',
      rating: 4,
      text: 'Beautiful cloth and deep pockets. The sleeves are a touch long on me, so I turn them back once.',
    },
    {
      name: 'Sample customer C',
      date: '2026-09-30',
      rating: 5,
      text: 'Kept me warm on a windy platform at six in the morning, which was the test.',
    },
  ],
  knitwear: [
    {
      name: 'Sample customer A',
      date: '2026-10-18',
      rating: 5,
      text: 'Soft from the first day and no itch at the neck. I went back for a second colour.',
    },
    {
      name: 'Sample customer B',
      date: '2026-10-02',
      rating: 5,
      text: 'Washed it cool and dried it flat as the label says. It looks new.',
    },
    {
      name: 'Sample customer C',
      date: '2026-09-22',
      rating: 4,
      text: 'It pilled a little under the arms in the first week and then stopped.',
    },
  ],
  dresses: [
    {
      name: 'Sample customer A',
      date: '2026-10-15',
      rating: 5,
      text: 'Falls exactly as in the picture. I wear it with boots during the week and flats on Sunday.',
    },
    {
      name: 'Sample customer B',
      date: '2026-10-04',
      rating: 4,
      text: 'Take your usual size. It has a little give at the waist, which I was glad about after dinner.',
    },
    {
      name: 'Sample customer C',
      date: '2026-09-19',
      rating: 5,
      text: 'Comfortable enough to forget about, and people keep asking where it is from.',
    },
  ],
  shirts: [
    {
      name: 'Sample customer A',
      date: '2026-10-16',
      rating: 5,
      text: 'The collar stands up under a jumper without any fuss.',
    },
    {
      name: 'Sample customer B',
      date: '2026-10-07',
      rating: 4,
      text: 'Lovely fabric. It needs an iron, but only a quick one.',
    },
    {
      name: 'Sample customer C',
      date: '2026-09-27',
      rating: 4,
      text: 'Roomy without being shapeless. I kept my normal size.',
    },
  ],
  trousers: [
    {
      name: 'Sample customer A',
      date: '2026-10-13',
      rating: 5,
      text: 'High enough to tuck everything in and long enough for heels.',
    },
    {
      name: 'Sample customer B',
      date: '2026-10-01',
      rating: 4,
      text: 'Firm at first. By the third wear they fitted like they were mine.',
    },
    {
      name: 'Sample customer C',
      date: '2026-09-18',
      rating: 4,
      text: 'Good weight for winter. I had them shortened by two centimetres.',
    },
  ],
  accessories: [
    {
      name: 'Sample customer A',
      date: '2026-10-17',
      rating: 5,
      text: 'Simple, well made and in use every single day since it arrived.',
    },
    {
      name: 'Sample customer B',
      date: '2026-10-05',
      rating: 5,
      text: 'The colour is a shade deeper than on my screen, and nicer for it.',
    },
    {
      name: 'Sample customer C',
      date: '2026-09-24',
      rating: 4,
      text: 'Took a week to soften. Now I would not swap it.',
    },
  ],
};

export const reviewsFor = (p: Product): Review[] => SAMPLES[p.category];
