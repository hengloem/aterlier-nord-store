import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { MAX_QTY } from '../core/cart';
import { Colour } from '../core/models';
import { Preferences } from '../core/ui';
import { Icon } from './icon';

@Component({
  selector: 'an-price',
  template: `<span [class.sale]="was()">{{ now() }}</span>
    @if (was()) {
      <s><span class="visually-hidden">Before: </span>{{ before() }}</s>
    }`,
  styles: `
    :host {
      display: inline-flex;
      gap: 0.6em;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .sale {
      color: var(--rust);
    }
    s {
      color: var(--soft);
    }
  `,
})
export class Price {
  private readonly prefs = inject(Preferences);
  readonly value = input.required<number>();
  readonly was = input<number>();
  protected readonly now = computed(() => this.prefs.money(this.value()));
  protected readonly before = computed(() => this.prefs.money(this.was() ?? 0));
}

@Component({
  selector: 'an-swatches',
  template: `
    <fieldset>
      <legend class="visually-hidden">Colour</legend>
      @for (c of colours(); track c.id) {
        <button
          type="button"
          [style.--c]="c.hex"
          [attr.aria-pressed]="c.id === value()"
          [attr.aria-label]="c.name"
          [title]="c.name"
          (click)="value.set(c.id)"
        ></button>
      }
    </fieldset>
  `,
  styles: `
    fieldset {
      display: flex;
      flex-wrap: wrap;
      gap: 0.15rem;
      margin-inline-start: -0.45rem;
    }
    button {
      display: grid;
      place-items: center;
      width: 1.75rem;
      height: 1.75rem;
    }
    button::before {
      content: '';
      width: 0.875rem;
      height: 0.875rem;
      border-radius: 50%;
      background: var(--c);
      box-shadow:
        inset 0 0 0 1px rgb(0 0 0 / 12%),
        0 0 0 3px var(--paper),
        0 0 0 4px transparent;
      transition: box-shadow 0.2s;
    }
    button:hover::before {
      box-shadow:
        inset 0 0 0 1px rgb(0 0 0 / 12%),
        0 0 0 3px var(--paper),
        0 0 0 4px var(--line);
    }
    button[aria-pressed='true']::before {
      box-shadow:
        inset 0 0 0 1px rgb(0 0 0 / 12%),
        0 0 0 3px var(--paper),
        0 0 0 4px var(--ink);
    }
  `,
})
export class Swatches {
  readonly colours = input.required<Colour[]>();
  readonly value = model.required<string>();
}

@Component({
  selector: 'an-sizes',
  template: `
    <fieldset>
      <legend class="visually-hidden">Size</legend>
      @for (s of sizes(); track s) {
        <button
          type="button"
          [attr.aria-pressed]="s === value()"
          [disabled]="soldOut().includes(s)"
          [title]="soldOut().includes(s) ? 'Sold out' : ''"
          (click)="value.set(s)"
        >
          {{ s }}
        </button>
      }
    </fieldset>
  `,
  styles: `
    fieldset {
      display: flex;
      flex-wrap: wrap;
      gap: 0.6rem;
    }
    button {
      min-width: 2.75rem;
      height: 2.75rem;
      padding-inline: 0.8rem;
      border: 1px solid var(--line);
      border-radius: 1.4rem;
      font-size: 0.8rem;
      font-weight: 700;
      transition:
        background-color 0.2s,
        color 0.2s,
        border-color 0.2s;
    }
    button:hover {
      border-color: var(--ink);
    }
    button[aria-pressed='true'] {
      background: var(--ink);
      border-color: var(--ink);
      color: var(--paper);
    }
    button:disabled {
      cursor: not-allowed;
      color: var(--soft);
      border-color: var(--line);
      background: linear-gradient(
        to top left,
        transparent calc(50% - 0.5px),
        var(--line) 50%,
        transparent calc(50% + 0.5px)
      );
    }
  `,
})
export class Sizes {
  readonly sizes = input.required<string[]>();
  readonly soldOut = input<string[], string[] | undefined>([], { transform: (v) => v ?? [] });
  readonly value = model<string | null>(null);
}

@Component({
  selector: 'an-quantity',
  imports: [Icon],
  template: `
    <button
      type="button"
      aria-label="One less"
      [disabled]="value() <= min()"
      (click)="set(value() - 1)"
    >
      <an-icon name="minus" [size]="14" />
    </button>
    <output aria-label="Quantity">{{ value() }}</output>
    <button
      type="button"
      aria-label="One more"
      [disabled]="value() >= max"
      (click)="set(value() + 1)"
    >
      <an-icon name="plus" [size]="14" />
    </button>
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      border: 1px solid var(--line);
    }
    button {
      display: grid;
      place-items: center;
      width: 2.75rem;
      height: 2.75rem;
    }
    button:disabled {
      opacity: 0.35;
      cursor: default;
    }
    output {
      min-width: 1.5rem;
      text-align: center;
      font-variant-numeric: tabular-nums;
    }
  `,
})
export class Quantity {
  readonly value = input.required<number>();
  readonly min = input(1);
  readonly changed = output<number>();
  protected readonly max = MAX_QTY;

  protected set(n: number) {
    this.changed.emit(n);
  }
}

@Component({
  selector: 'an-stars',
  template: `<span class="track" role="img" [attr.aria-label]="value() + ' out of 5'"
    ><span class="fill" [style.width.%]="value() * 20"></span
  ></span>`,
  styles: `
    :host {
      display: inline-flex;
    }
    .track {
      --star: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M8 1.3l2 4.5 4.9.5-3.7 3.3 1 4.8L8 11.9l-4.2 2.5 1-4.8L1.1 6.3 6 5.8z'/%3E%3C/svg%3E");
      display: block;
      width: 5rem;
      height: 1rem;
      background: var(--line);
      mask: var(--star) 0 0 / 1rem 1rem repeat-x;
    }
    .fill {
      display: block;
      height: 100%;
      background: var(--ink);
    }
  `,
})
export class Stars {
  readonly value = input.required<number>();
}

export interface Crumb {
  label: string;
  path?: string;
}

@Component({
  selector: 'an-crumbs',
  imports: [RouterLink],
  template: `
    <nav aria-label="Breadcrumb">
      <ol>
        <li><a routerLink="/">Home</a></li>
        @for (c of trail(); track c.label) {
          <li>
            @if (c.path) {
              <a [routerLink]="c.path">{{ c.label }}</a>
            } @else {
              <span aria-current="page">{{ c.label }}</span>
            }
          </li>
        }
      </ol>
    </nav>
  `,
  styles: `
    ol {
      display: flex;
      flex-wrap: wrap;
      gap: 0.25rem 0.5rem;
      font-size: var(--small);
      color: var(--soft);
    }
    li + li::before {
      content: '/';
      margin-inline-end: 0.5rem;
      color: var(--line);
    }
    a {
      text-decoration: none;
    }
    a:hover {
      color: var(--ink);
    }
    span {
      color: var(--ink);
    }
  `,
})
export class Crumbs {
  readonly trail = input.required<Crumb[]>();
}

/** Fades an element in when it scrolls into view. Give a number to delay it by that many steps. */
@Directive({
  selector: '[anReveal]',
  host: { '[style.--delay]': 'delay()' },
})
export class Reveal {
  readonly anReveal = input<number, number | string>(0, { transform: (v) => Number(v) || 0 });
  protected readonly delay = computed(() =>
    this.anReveal() ? `${this.anReveal() * 0.09}s` : null,
  );

  constructor() {
    const el: HTMLElement = inject(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    // Added in the browser only: without JavaScript the content is simply visible.
    afterNextRender(() => {
      if (el.getBoundingClientRect().top < innerHeight) return;
      el.classList.add('reveal');
      const io = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          el.classList.add('is-in');
          io.disconnect();
        },
        { rootMargin: '0px 0px -8% 0px' },
      );
      io.observe(el);
      destroyRef.onDestroy(() => io.disconnect());
    });
  }
}
