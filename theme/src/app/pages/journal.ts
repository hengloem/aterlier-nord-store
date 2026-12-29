import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Catalog } from '../core/catalog';
import { ARTICLES } from '../core/data/journal';
import { Seo } from '../core/seo';
import { THEME } from '../core/theme.config';
import { Crumbs, Price } from '../shared/controls';
import { Look } from '../shared/look';
import { NotFound } from './not-found';

@Component({
  selector: 'an-journal',
  imports: [DatePipe, RouterLink],
  template: `
    <header class="page-head">
      <h1 class="title-l">Journal</h1>
      <p>Notes on wearing, making and looking after clothes.</p>
      <div class="topics" role="group" aria-label="Topics">
        @for (t of topics; track t) {
          <button type="button" [attr.aria-pressed]="t === topic()" (click)="topic.set(t)">
            {{ t }}
          </button>
        }
      </div>
    </header>
    <ul class="wrap">
      @for (a of shown(); track a.slug; let first = $first) {
        <li>
          <a [routerLink]="['/journal', a.slug]">
            <img
              [src]="a.cover"
              [srcset]="a.cover.replace('.webp', '-sm.webp') + ' 800w, ' + a.cover + ' 1600w'"
              sizes="(width < 48rem) 100vw, 60vw"
              [alt]="a.coverAlt"
              [attr.loading]="first ? 'eager' : 'lazy'"
              width="1600"
              height="1200"
            />
            <div>
              <h2>{{ a.title }}</h2>
              <p>{{ a.excerpt }}</p>
              <p class="soft meta">{{ a.topic }}, {{ a.date | date: 'd MMMM y' }}</p>
            </div>
          </a>
        </li>
      }
    </ul>
  `,
  styles: `
    .topics {
      display: flex;
      flex-wrap: wrap;
      gap: 0 1.75rem;
      margin-top: 1.5rem;
    }
    .topics button {
      min-height: 2.75rem;
      border-bottom: 2px solid transparent;
      color: var(--soft);
    }
    .topics button:hover,
    .topics button[aria-pressed='true'] {
      color: var(--ink);
    }
    .topics button[aria-pressed='true'] {
      border-color: currentColor;
    }
    ul {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: clamp(2.5rem, 5vw, 4.5rem) clamp(1rem, 2vw, 2rem);
    }
    li {
      grid-column: span 2;
    }
    li:first-child {
      grid-column: 1 / -1;
    }
    li:nth-child(2),
    li:nth-child(3) {
      grid-column: span 3;
    }
    a {
      text-decoration: none;
    }
    a:hover h2 {
      text-decoration: underline;
      text-decoration-thickness: 1px;
      text-underline-offset: 0.2em;
    }
    img {
      width: 100%;
      aspect-ratio: 4 / 3;
      object-fit: cover;
    }
    div {
      display: grid;
      align-content: center;
      gap: 0.6rem;
      padding-top: 1.1rem;
    }
    .topics {
      padding-top: 0;
    }
    h2 {
      font-size: var(--title-s);
    }
    .meta {
      font-size: var(--small);
    }
    li:first-child a {
      display: grid;
      grid-template-columns: 1.7fr 1fr;
      gap: clamp(1.5rem, 4vw, 4rem);
    }
    li:first-child img {
      aspect-ratio: 16 / 10;
    }
    li:first-child h2 {
      font-size: var(--title-m);
      font-weight: 300;
    }
    @media (width < 60rem) {
      li,
      li:nth-child(n) {
        grid-column: span 3;
      }
      li:first-child {
        grid-column: 1 / -1;
      }
    }
    @media (width < 40rem) {
      li:nth-child(n) {
        grid-column: 1 / -1;
      }
      li:first-child a {
        grid-template-columns: minmax(0, 1fr);
        gap: 0;
      }
    }
  `,
})
export class Journal {
  protected readonly topics = ['All', ...new Set(ARTICLES.map((a) => a.topic))];
  protected readonly topic = signal('All');
  protected readonly shown = computed(() =>
    ARTICLES.filter((a) => this.topic() === 'All' || a.topic === this.topic()),
  );
}

@Component({
  selector: 'an-article',
  imports: [Crumbs, DatePipe, Look, NotFound, Price, RouterLink],
  template: `
    @if (article(); as a) {
      <article>
        <header class="wrap">
          <an-crumbs [trail]="[{ label: 'Journal', path: '/journal' }, { label: a.title }]" />
          <h1 class="title-l">{{ a.title }}</h1>
          <p class="lead soft">{{ a.excerpt }}</p>
          <p class="soft meta">
            {{ a.topic }}, {{ a.date | date: 'd MMMM y' }}, {{ a.minutes }} minute read
          </p>
        </header>
        <img
          class="cover"
          [src]="a.cover"
          [srcset]="a.cover.replace('.webp', '-sm.webp') + ' 800w, ' + a.cover + ' 1600w'"
          sizes="100vw"
          [alt]="a.coverAlt"
          fetchpriority="high"
          width="1600"
          height="1200"
        />
        <div class="body">
          @for (b of a.body; track $index) {
            @switch (b.type) {
              @case ('p') {
                <p>{{ b.text }}</p>
              }
              @case ('h') {
                <h2 class="title-s">{{ b.text }}</h2>
              }
              @case ('list') {
                <ul>
                  @for (i of b.items; track i) {
                    <li>{{ i }}</li>
                  }
                </ul>
              }
              @case ('image') {
                <figure>
                  <img [src]="b.src" [alt]="b.alt" loading="lazy" width="1600" height="1200" />
                  @if (b.caption) {
                    <figcaption class="soft">{{ b.caption }}</figcaption>
                  }
                </figure>
              }
              @case ('product') {
                @if (find(b.slug); as p) {
                  <a class="piece" [routerLink]="['/product', p.slug]">
                    <an-look [product]="p" sizes="9rem" />
                    <span
                      ><b>{{ p.name }}</b
                      ><span class="soft">{{ p.headline }}</span
                      ><an-price [value]="p.price" [was]="p.was"
                    /></span>
                  </a>
                }
              }
            }
          }
        </div>
      </article>
      <nav class="wrap more" aria-label="More stories">
        <h2 class="title-m">Keep reading</h2>
        <ul>
          @for (m of more(); track m.slug) {
            <li>
              <a [routerLink]="['/journal', m.slug]"
                ><img
                  [src]="m.cover.replace('.webp', '-sm.webp')"
                  [alt]="m.coverAlt"
                  loading="lazy"
                  width="800"
                  height="600"
                /><span class="title-s">{{ m.title }}</span></a
              >
            </li>
          }
        </ul>
      </nav>
    } @else {
      <an-not-found />
    }
  `,
  styleUrl: './article.scss',
})
export class ArticlePage {
  private readonly catalog = inject(Catalog);
  private readonly seo = inject(Seo);
  readonly slug = input.required<string>();
  protected readonly article = computed(() => ARTICLES.find((a) => a.slug === this.slug()));
  protected readonly more = computed(() => {
    const i = ARTICLES.findIndex((a) => a.slug === this.slug());
    return [1, 2, 3].map((n) => ARTICLES[(i + n) % ARTICLES.length]);
  });

  constructor() {
    effect(() => {
      const a = this.article();
      if (!a) return;
      this.seo.set(
        {
          title: a.title,
          description: a.excerpt,
          image: a.cover,
          data: {
            '@type': 'Article',
            headline: a.title,
            datePublished: a.date,
            author: { '@type': 'Organization', name: THEME.brand },
          },
        },
        `/journal/${a.slug}`,
      );
    });
  }

  protected find(slug: string) {
    return this.catalog.find(slug);
  }
}
