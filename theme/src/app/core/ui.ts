import { computed, DOCUMENT, effect, inject, Service, signal } from '@angular/core';
import { persisted } from './persisted';
import { Currency, THEME } from './theme.config';

export type Panel = 'menu' | 'cart' | 'search';
export type ColourScheme = 'auto' | 'light' | 'dark';

const isStrings = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((s) => typeof s === 'string');

/** Which side panel is open, and short messages at the bottom of the screen. */
@Service()
export class Ui {
  readonly panel = signal<Panel | null>(null);
  /** The text stays while the message fades out. */
  readonly toast = signal({ text: '', open: false });
  /** Product whose picture travels between a card and its page. */
  readonly travelling = signal<string | null>(null);
  private timer?: ReturnType<typeof setTimeout>;

  open(panel: Panel) {
    this.panel.set(panel);
  }

  close() {
    this.panel.set(null);
  }

  say(text: string) {
    clearTimeout(this.timer);
    this.toast.set({ text, open: true });
    this.timer = setTimeout(() => this.toast.set({ text, open: false }), 3200);
  }
}

@Service()
export class Wishlist {
  private readonly saved = persisted<string[]>('wishlist', [], isStrings);
  readonly slugs = this.saved.asReadonly();
  readonly count = computed(() => this.saved().length);

  has(slug: string) {
    return this.saved().includes(slug);
  }

  toggle(slug: string): boolean {
    const add = !this.has(slug);
    this.saved.update((all) => (add ? [slug, ...all] : all.filter((s) => s !== slug)));
    return add;
  }
}

/** Products opened lately, newest first. */
@Service()
export class Recent {
  // A product page can report itself before the older list has been read.
  private readonly seen = persisted<string[]>('recent', [], isStrings, (stored, current) =>
    this.latest([...current, ...stored]),
  );
  readonly slugs = this.seen.asReadonly();

  add(slug: string) {
    this.seen.update((all) => this.latest([slug, ...all]));
  }

  private latest(slugs: string[]) {
    return [...new Set(slugs)].slice(0, 8);
  }
}

@Service()
export class Preferences {
  private readonly root = inject(DOCUMENT).documentElement;

  readonly scheme = persisted<ColourScheme>(
    'scheme',
    'auto',
    (v): v is ColourScheme => v === 'auto' || v === 'light' || v === 'dark',
  );
  readonly currencyCode = persisted<string>(
    'currency',
    THEME.currencies[0].code,
    (v): v is string => THEME.currencies.some((c) => c.code === v),
  );
  readonly currency = computed<Currency>(
    () => THEME.currencies.find((c) => c.code === this.currencyCode()) ?? THEME.currencies[0],
  );

  private readonly formatter = computed(() => {
    const { code, locale } = this.currency();
    return new Intl.NumberFormat(locale, { style: 'currency', currency: code });
  });

  constructor() {
    effect(() => {
      const scheme = this.scheme();
      if (scheme === 'auto') this.root.removeAttribute('data-scheme');
      else this.root.setAttribute('data-scheme', scheme);
    });
  }

  /** Formats a base-currency amount in the currency the visitor picked. */
  money(amount: number): string {
    return this.formatter().format(amount * this.currency().rate);
  }
}
