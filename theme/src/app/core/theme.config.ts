/**
 * Everything you are likely to rename lives in this file: brand, season,
 * navigation, currencies, shipping rules and social links.
 */
export interface NavLink {
  label: string;
  path: string;
  query?: Record<string, string>;
}

export interface Currency {
  code: string;
  /** BCP 47 locale that decides where the symbol goes. */
  locale: string;
  /** Multiplier against the base prices in products.ts. */
  rate: number;
}

export const THEME = {
  brand: 'Atelier Nord',
  tagline: 'Knitwear, outerwear and dresses for the colder half of the year.',
  /** Public address of your shop. Used for canonical links and sharing. */
  siteUrl: 'https://example.com',
  season: { name: 'Fall / Winter', year: '2026' },

  contact: {
    email: 'hello@example.com',
    phone: '+00 000 00 00 00',
    address: ['Example Street 12', '000 00 Your City'],
  },

  currencies: [
    { code: 'EUR', locale: 'en-IE', rate: 1 },
    { code: 'USD', locale: 'en-US', rate: 1.1 },
    { code: 'GBP', locale: 'en-GB', rate: 0.86 },
  ] satisfies Currency[] as Currency[],

  shipping: {
    /** Order value (base currency) from which standard delivery is free. */
    freeFrom: 150,
    /** Offered in the checkout, the first one is chosen. Replace with the countries you deliver to. */
    countries: ['Country one', 'Country two', 'Country three'],
    methods: [
      { id: 'standard', label: 'Standard', note: '3 to 5 working days', price: 6.9 },
      { id: 'express', label: 'Express', note: '1 to 2 working days', price: 14.9 },
      { id: 'pickup', label: 'Collect in store', note: 'Ready the next working day', price: 0 },
    ],
  },

  /** Code -> share of the subtotal taken off. Replace with a call to your backend. */
  promoCodes: { NORD10: 0.1 } as Record<string, number>,

  nav: {
    header: [
      { label: 'Shop', path: '/shop' },
      { label: 'Collections', path: '/collections' },
      { label: 'Journal', path: '/journal' },
      { label: 'About', path: '/about' },
    ] satisfies NavLink[] as NavLink[],

    menu: [
      { label: 'New in', path: '/shop', query: { sort: 'newest' } },
      { label: 'Coats and jackets', path: '/shop/outerwear' },
      { label: 'Knitwear', path: '/shop/knitwear' },
      { label: 'Dresses and skirts', path: '/shop/dresses' },
      { label: 'Shirts and blouses', path: '/shop/shirts' },
      { label: 'Trousers', path: '/shop/trousers' },
      { label: 'Accessories', path: '/shop/accessories' },
    ] satisfies NavLink[] as NavLink[],

    footer: [
      {
        title: 'Help',
        links: [
          { label: 'Questions', path: '/faq' },
          { label: 'Delivery and returns', path: '/delivery-returns' },
          { label: 'Size guide', path: '/size-guide' },
          { label: 'Contact', path: '/contact' },
        ],
      },
      {
        title: 'Atelier',
        links: [
          { label: 'About', path: '/about' },
          { label: 'Journal', path: '/journal' },
          { label: 'Collections', path: '/collections' },
          { label: 'Stores', path: '/contact' },
        ],
      },
      {
        title: 'Homepages',
        links: [
          { label: 'Lookbook', path: '/' },
          { label: 'Editorial', path: '/home/editorial' },
          { label: 'Split', path: '/home/split' },
          { label: 'Elements', path: '/elements' },
        ],
      },
    ] satisfies { title: string; links: NavLink[] }[] as { title: string; links: NavLink[] }[],
  },

  social: [
    { label: 'Instagram', url: 'https://www.instagram.com/' },
    { label: 'Pinterest', url: 'https://www.pinterest.com/' },
    { label: 'TikTok', url: 'https://www.tiktok.com/' },
  ],
};
