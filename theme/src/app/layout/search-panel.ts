import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Catalog } from '../core/catalog';
import { Ui } from '../core/ui';
import { Price } from '../shared/controls';
import { Icon } from '../shared/icon';
import { Look } from '../shared/look';

@Component({
  selector: 'an-search-panel',
  imports: [Icon, Look, Price, RouterLink],
  template: `
    <form role="search" (submit)="go($event)">
      <label class="visually-hidden" for="site-search">Search the shop</label>
      <input
        #box
        id="site-search"
        type="search"
        autofocus
        autocomplete="off"
        placeholder="Wool coat, rust, trousers"
        [value]="text()"
        (input)="text.set(box.value)"
      />
      <button type="submit" class="icon-btn" aria-label="Show all results">
        <an-icon name="search" [size]="24" />
      </button>
    </form>
    <p class="status soft" role="status">
      @if (!text().trim()) {
        Popular right now
      } @else if (hits().length) {
        {{ hits().length }} {{ hits().length === 1 ? 'match' : 'matches' }}
        @if (hits().length > shown().length) {
          <a class="link" routerLink="/shop" [queryParams]="{ q: text().trim() }">Show all</a>
        }
      } @else {
        Nothing matches “{{ text() }}”. Try a colour or a material.
      }
    </p>
    <ul>
      @for (p of shown(); track p.slug) {
        <li>
          <a [routerLink]="['/product', p.slug]">
            <an-look [product]="p" sizes="12rem" />
            <span>{{ p.name }}</span>
            <an-price class="soft" [value]="p.price" [was]="p.was" />
          </a>
        </li>
      }
    </ul>
  `,
  styles: `
    :host {
      display: block;
      padding: 0 var(--gutter) 2.5rem;
    }
    form {
      display: flex;
      align-items: center;
      border-bottom: 1px solid var(--ink);
    }
    input {
      flex: 1;
      min-width: 0;
      padding: 0.5rem 0;
      border: 0;
      background: none;
      font-size: clamp(1.4rem, 4vw, 2.6rem);
      font-weight: 300;
    }
    input:focus-visible {
      outline: 0;
    }
    form:has(input:focus-visible) {
      box-shadow: 0 1px var(--ink);
    }
    input::placeholder {
      color: var(--soft);
      opacity: 0.7;
    }
    input::-webkit-search-cancel-button {
      display: none;
    }
    .status .link {
      margin-inline-start: 0.75rem;
    }
    .status {
      margin-block: 1.25rem 1rem;
      font-size: var(--small);
    }
    ul {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(8.5rem, 1fr));
      grid-template-rows: auto;
      gap: 1.25rem;
    }
    li a {
      display: grid;
      gap: 0.15rem;
      font-size: var(--small);
      text-decoration: none;
    }
    an-look {
      margin-bottom: 0.4rem;
    }
    li a:hover span:first-of-type {
      text-decoration: underline;
      text-underline-offset: 0.2em;
    }
  `,
})
export class SearchPanel {
  private readonly catalog = inject(Catalog);
  private readonly router = inject(Router);
  private readonly ui = inject(Ui);

  protected readonly text = signal('');
  protected readonly hits = computed(() =>
    this.text().trim() ? this.catalog.query({ text: this.text() }) : [],
  );
  protected readonly shown = computed(() =>
    (this.text().trim() ? this.hits() : this.catalog.query({ sort: 'rating' })).slice(0, 6),
  );

  protected go(e: Event) {
    e.preventDefault();
    this.ui.close();
    this.router.navigate(['/shop'], { queryParams: { q: this.text().trim() || null } });
  }
}
