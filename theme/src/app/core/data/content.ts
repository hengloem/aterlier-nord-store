/** Copy for the help pages. Placeholder terms: replace them with your own. */

export interface Faq {
  group: string;
  items: { q: string; a: string }[];
}

export const FAQS: Faq[] = [
  {
    group: 'Orders',
    items: [
      {
        q: 'Can I change an order after placing it?',
        a: 'Yes, for one hour. Write to us with your order number and we will change the size, colour or address before it is packed.',
      },
      {
        q: 'Which payment methods do you accept?',
        a: 'Cards, bank transfer and the wallets listed at checkout. Connect your own payment provider to show the methods you offer.',
      },
      {
        q: 'Do I need an account?',
        a: 'No. You can check out as a guest. With an account you can follow orders and save your sizes.',
      },
    ],
  },
  {
    group: 'Delivery',
    items: [
      {
        q: 'How long does delivery take?',
        a: 'Standard delivery takes 3 to 5 working days, express 1 to 2. You get a tracking link when the parcel leaves us.',
      },
      {
        q: 'What does delivery cost?',
        a: 'Standard delivery is free above the amount shown in your cart. Below that we charge a flat rate.',
      },
      {
        q: 'Can I collect my order?',
        a: 'Yes. Choose “Collect in store” at checkout. We send an email when it is ready, usually the next working day.',
      },
    ],
  },
  {
    group: 'Returns',
    items: [
      {
        q: 'How do I return something?',
        a: 'Start the return from your account, print the label and drop the parcel off. You have 30 days from delivery.',
      },
      {
        q: 'When do I get my money back?',
        a: 'Within five working days after the parcel reaches us, to the payment method you used.',
      },
      {
        q: 'Can I exchange for another size?',
        a: 'Yes. Choose “Exchange” when you start the return. We hold the new size for you while the parcel is on its way.',
      },
    ],
  },
  {
    group: 'Product and care',
    items: [
      {
        q: 'How do I find my size?',
        a: 'Compare your measurements with the size guide. Each product page also tells you how the piece fits and what the model wears.',
      },
      {
        q: 'Do you repair clothes?',
        a: 'Yes. We replace buttons and close small holes in anything we have made. Write to us with a photo.',
      },
    ],
  },
];

export interface TextPage {
  title: string;
  intro: string;
  sections: { heading: string; text: string[]; list?: string[] }[];
}

export const TEXT_PAGES: Record<string, TextPage> = {
  'delivery-returns': {
    title: 'Delivery and returns',
    intro: 'What it costs, how long it takes, and how to send something back.',
    sections: [
      {
        heading: 'Delivery',
        text: ['We pack orders placed before noon on the same working day.'],
        list: [
          'Standard: 3 to 5 working days',
          'Express: 1 to 2 working days',
          'Collect in store: ready the next working day',
        ],
      },
      {
        heading: 'Returns',
        text: [
          'You have 30 days to change your mind. Items should be unworn, with their labels attached.',
          'Start the return from your account or with the slip in your parcel. The label is free.',
        ],
      },
      {
        heading: 'Refunds',
        text: [
          'We refund the payment method you used, within five working days after the parcel arrives.',
        ],
      },
      {
        heading: 'Something is wrong',
        text: [
          'If a piece arrives damaged, send us a photo within 14 days. We replace it or refund it, whichever you prefer.',
        ],
      },
    ],
  },
  privacy: {
    title: 'Privacy',
    intro: 'Placeholder text. Replace it with a policy that fits your business and your country.',
    sections: [
      {
        heading: 'What we collect',
        text: [
          'Contact details, delivery address and order history. We need them to send your order and answer your questions.',
        ],
      },
      {
        heading: 'What this demo stores',
        text: [
          'Your cart, saved items and display settings are kept in this browser only. Clearing the browser data removes them.',
        ],
      },
      {
        heading: 'Your choices',
        text: ['You can ask for a copy of your data, correct it or have it deleted at any time.'],
      },
    ],
  },
  terms: {
    title: 'Terms of sale',
    intro:
      'Placeholder text. Replace it with terms checked by someone who knows the law where you trade.',
    sections: [
      { heading: 'Orders', text: ['A contract is formed when we confirm your order by email.'] },
      {
        heading: 'Prices',
        text: ['Prices include tax. Delivery is added at checkout before you pay.'],
      },
      {
        heading: 'Withdrawal',
        text: [
          'You can withdraw from the purchase within 14 days of delivery without giving a reason.',
        ],
      },
    ],
  },
};

export const SIZE_TABLE = {
  head: ['Size', 'EU', 'Bust', 'Waist', 'Hip'],
  rows: [
    ['XS', '34', '80–83', '62–65', '88–91'],
    ['S', '36', '84–87', '66–69', '92–95'],
    ['M', '38', '88–91', '70–73', '96–99'],
    ['L', '40', '92–95', '74–78', '100–103'],
    ['XL', '42', '96–100', '79–83', '104–107'],
    ['XXL', '44', '101–106', '84–89', '108–112'],
  ],
};

export const STORES = [
  {
    city: 'Harbour store',
    address: ['Example Quay 4', '000 00 Your City'],
    hours: 'Monday to Saturday, 10 to 18',
  },
  {
    city: 'Old town store',
    address: ['Example Square 19', '000 00 Your City'],
    hours: 'Monday to Friday, 11 to 19',
  },
  {
    city: 'Studio shop',
    address: ['Example Yard 2', '000 00 Your City'],
    hours: 'Thursday to Saturday, 12 to 17',
  },
];
