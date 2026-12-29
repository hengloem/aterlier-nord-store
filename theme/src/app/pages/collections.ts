import { Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Catalog } from '../core/catalog';
import { Seo } from '../core/seo';
import { Crumbs, Reveal } from '../shared/controls';
import { Look } from '../shared/look';
import { ProductCard } from '../shared/product-card';
import { NotFound } from './not-found';

@Component({
  selector: 'an-collections',
  imports: [RouterLink],
  template: `
    <header class="page-head">
      <h1 class="title-l">Collections</h1>
      <p>Three small families of clothes. Pieces inside each one are made to be worn together.</p>
    </header>
    <ul class="wrap">
      @for (c of collections; track c.slug) {
        <li>
          <a [routerLink]="['/collections', c.slug]">
            <img
              [src]="'images/editorial/' + c.cover + '.webp'"
              [srcset]="
                'images/editorial/' +
                c.cover +
                '-sm.webp 800w, images/editorial/' +
                c.cover +
                '.webp 1600w'
              "
              sizes="(width < 48rem) 100vw, 60vw"
              alt=""
              width="1600"
              height="1200"
            />
            <div>
              <h2 class="title-l">{{ c.name }}</h2>
              <p class="soft">{{ c.line }}</p>
            </div>
          </a>
        </li>
      }
    </ul>
  `,
  styles: `
    ul {
      display: grid;
      gap: clamp(2.5rem, 6vw, 6rem);
    }
    a {
      display: grid;
      grid-template-columns: 1.7fr 1fr;
      align-items: end;
      gap: 1.25rem clamp(1.5rem, 4vw, 4rem);
      text-decoration: none;
    }
    li:nth-child(even) a {
      grid-template-columns: 1fr 1.7fr;
    }
    li:nth-child(even) img {
      order: 1;
    }
    li:nth-child(even) div {
      text-align: end;
    }
    img {
      width: 100%;
      aspect-ratio: 16 / 10;
      object-fit: cover;
      transition: filter 0.5s;
    }
    a:hover img {
      filter: saturate(1.25);
    }
    h2 {
      font-size: clamp(2rem, 1.2rem + 2.8vw, 4rem);
    }
    p {
      margin-top: 0.75rem;
    }
    @media (width < 48rem) {
      a,
      li:nth-child(even) a {
        grid-template-columns: minmax(0, 1fr);
      }
      li:nth-child(even) img {
        order: 0;
      }
      li:nth-child(even) div {
        text-align: start;
      }
    }
  `,
})
export class Collections {
  protected readonly collections = inject(Catalog).collections;
}

@Component({
  selector: 'an-collection',
  imports: [Crumbs, Look, NotFound, ProductCard, Reveal, RouterLink],
  template: `
    @if (collection(); as c) {
      <header class="wrap">
        <div>
          <an-crumbs
            [trail]="[{ label: 'Collections', path: '/collections' }, { label: c.name }]"
          />
          <h1 class="title-l">{{ c.name }}</h1>
          <p class="lead">{{ c.text }}</p>
          <p class="soft">{{ products().length }} pieces</p>
        </div>
        <a class="lead-look" [routerLink]="['/product', c.lead]"
          ><an-look
            [product]="lead()!"
            [pop]="true"
            [priority]="true"
            sizes="(width < 48rem) 100vw, 60vw"
        /></a>
      </header>
      <div class="wrap section">
        <h2 class="visually-hidden">Pieces in this collection</h2>
        <div class="product-grid">
          @for (p of products(); track p.slug; let i = $index) {
            <an-product-card [product]="p" [morph]="true" [anReveal]="i % 4" />
          }
        </div>
      </div>
      <nav class="wrap" aria-label="Next collection">
        <a class="next" [routerLink]="['/collections', next()!.slug]"
          ><span class="soft">Next collection</span
          ><span class="title-l">{{ next()!.name }}</span></a
        >
      </nav>
    } @else {
      <an-not-found />
    }
  `,
  styles: `
    header {
      display: grid;
      grid-template-columns: 1fr 1fr;
      align-items: center;
      gap: clamp(2rem, 6vw, 7rem);
      padding-top: clamp(7rem, 16.5vw, 17rem);
    }
    header div {
      display: grid;
      gap: 1.25rem;
    }
    .lead-look {
      display: block;
      margin-inline: clamp(0rem, 5vw, 6rem);
    }
    an-look {
      aspect-ratio: 1 / 0.9;
    }
    .next {
      display: grid;
      gap: 0.5rem;
      padding-top: 2.5rem;
      border-top: 1px solid var(--line);
      text-decoration: none;
    }
    .next:hover .title-l {
      text-decoration: underline;
      text-decoration-thickness: 1px;
      text-underline-offset: 0.15em;
    }
    @media (width < 48rem) {
      header {
        grid-template-columns: minmax(0, 1fr);
        gap: 7.5rem;
        padding-top: 2rem;
      }
    }
  `,
})
export class CollectionPage {
  private readonly catalog = inject(Catalog);
  private readonly seo = inject(Seo);
  readonly slug = input.required<string>();

  protected readonly collection = computed(() =>
    this.catalog.collections.find((c) => c.slug === this.slug()),
  );
  protected readonly products = computed(() => this.catalog.query({ collection: this.slug() }));
  protected readonly lead = computed(() => this.catalog.find(this.collection()?.lead));
  protected readonly next = computed(() => {
    const all = this.catalog.collections;
    return all[(all.findIndex((c) => c.slug === this.slug()) + 1) % all.length];
  });

  constructor() {
    effect(() => {
      const c = this.collection();
      if (c)
        this.seo.set(
          { title: c.name, description: c.text, image: `images/editorial/${c.cover}.webp` },
          `/collections/${c.slug}`,
        );
    });
  }
}
