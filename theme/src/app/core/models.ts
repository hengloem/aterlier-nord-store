export type CategoryId =
  'outerwear' | 'knitwear' | 'dresses' | 'shirts' | 'trousers' | 'accessories';

export interface Category {
  id: CategoryId;
  name: string;
  intro: string;
}

export interface Colour {
  id: string;
  name: string;
  hex: string;
}

/** Which part of the cut-out a card shows. */
export type Framing = 'upper' | 'lower' | 'object';

/** One picture in the product gallery. */
export type View = 'front' | 'back' | 'detail' | 'fabric';

export interface Product {
  /** Used in the address and in the picture file names. */
  slug: string;
  name: string;
  headline: string;
  price: number;
  /** Former price. When set, the product counts as on sale. */
  was?: number;
  category: CategoryId;
  collection: string;
  colours: Colour[];
  sizes: string[];
  soldOut?: string[];
  description: string;
  details: string[];
  material: string;
  care: string;
  fit?: string;
  framing: Framing;
  /** ISO date, drives the "newest" sort and the "New" label. */
  added: string;
  isNew?: boolean;
  rating: number;
  reviews: number;
  /** Slugs shown under "Shop the look". */
  pairs: string[];
  /**
   * Plain photographs. When set they replace the layered cut-out pictures,
   * first one on cards, all of them in the gallery.
   */
  photos?: string[];
}

export interface Collection {
  slug: string;
  name: string;
  line: string;
  text: string;
  cover: string;
  lead: string;
}

export type ArticleBlock =
  | { type: 'p'; text: string }
  | { type: 'h'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'image'; src: string; alt: string; caption?: string }
  | { type: 'product'; slug: string };

export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  topic: string;
  date: string;
  minutes: number;
  cover: string;
  coverAlt: string;
  body: ArticleBlock[];
}

export interface CartLine {
  slug: string;
  colour: string;
  size: string;
  qty: number;
}

export interface OrderSummary {
  id: string;
  date: string;
  lines: CartLine[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  status: 'Preparing' | 'On its way' | 'Delivered';
  email?: string;
  delivery?: string;
}
