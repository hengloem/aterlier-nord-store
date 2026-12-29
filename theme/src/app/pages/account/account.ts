import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { email, form, FormField, FormRoot, required } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { Cart } from '../../core/cart';
import { Catalog } from '../../core/catalog';
import { Recent, Ui } from '../../core/ui';
import { Price } from '../../shared/controls';
import { FieldError, focusFirstError } from '../../shared/field-error';
import { Look } from '../../shared/look';

type Tab = 'orders' | 'details' | 'recent';

@Component({
  selector: 'an-account',
  imports: [DatePipe, FieldError, FormField, FormRoot, Look, Price, RouterLink],
  template: `
    <header class="page-head">
      <h1 class="title-l">Your account</h1>
      <p>Orders placed in this browser, your details and the pieces you looked at.</p>
    </header>
    <div class="wrap layout">
      <nav aria-label="Account">
        @for (t of tabs; track t.id) {
          <button
            type="button"
            [attr.aria-current]="tab() === t.id ? 'page' : null"
            (click)="tab.set(t.id)"
          >
            {{ t.label }}
          </button>
        }
        <a routerLink="/wishlist">Saved items</a>
        <a routerLink="/account/sign-in">Sign out</a>
      </nav>

      @switch (tab()) {
        @case ('orders') {
          <section aria-label="Orders">
            @for (o of cart.orders(); track o.id) {
              <article>
                <div class="line">
                  <h2>
                    <a [routerLink]="['/order', o.id]">{{ o.id }}</a>
                  </h2>
                  <span>{{ o.status }}</span>
                  <span class="soft">{{ o.date | date: 'd MMMM y' }}</span>
                  <an-price [value]="o.total" />
                </div>
                <ul>
                  @for (l of o.lines; track $index) {
                    @if (find(l.slug); as p) {
                      <li>
                        <a [routerLink]="['/product', p.slug]"
                          ><an-look [product]="p" [colour]="l.colour" sizes="6rem"
                        /></a>
                      </li>
                    }
                  }
                </ul>
              </article>
            } @empty {
              <p class="lead">No orders yet.</p>
              <p class="soft">When you place one, you can follow it here.</p>
              <a class="btn" routerLink="/shop">Go to the shop</a>
            }
          </section>
        }
        @case ('details') {
          <form class="form-grid" [formRoot]="form">
            <label class="field half"
              ><span>First name</span
              ><input class="input" autocomplete="given-name" [formField]="form.first" /><an-error
                [of]="form.first"
            /></label>
            <label class="field half"
              ><span>Last name</span
              ><input class="input" autocomplete="family-name" [formField]="form.last" /><an-error
                [of]="form.last"
            /></label>
            <label class="field"
              ><span>Email</span
              ><input
                class="input"
                type="email"
                autocomplete="email"
                [formField]="form.email" /><an-error [of]="form.email"
            /></label>
            <label class="field half">
              <span>Usual size</span>
              <select class="input" [formField]="form.size">
                @for (s of ['XS', 'S', 'M', 'L', 'XL', 'XXL']; track s) {
                  <option [value]="s">{{ s }}</option>
                }
              </select>
            </label>
            <label class="check"
              ><input type="checkbox" [formField]="form.letters" /><span
                >Send me letters from the atelier</span
              ></label
            >
            <div><button type="submit" class="btn">Save details</button></div>
          </form>
        }
        @case ('recent') {
          <section aria-label="Recently viewed">
            <ul class="recent">
              @for (slug of recent.slugs(); track slug) {
                @if (find(slug); as p) {
                  <li>
                    <a [routerLink]="['/product', p.slug]"
                      ><an-look [product]="p" sizes="14rem" />{{ p.name }}</a
                    >
                  </li>
                }
              } @empty {
                <li class="lead">Nothing here yet.</li>
              }
            </ul>
          </section>
        }
      }
    </div>
  `,
  styles: `
    .layout {
      display: grid;
      grid-template-columns: 12rem minmax(0, 1fr);
      gap: 2rem clamp(2rem, 6vw, 7rem);
      align-items: start;
    }
    nav {
      display: grid;
      justify-items: start;
    }
    nav > * {
      display: inline-flex;
      align-items: center;
      min-height: 2.75rem;
      color: var(--soft);
      text-decoration: none;
    }
    nav > :hover,
    nav [aria-current] {
      color: var(--ink);
    }
    nav [aria-current] {
      font-weight: 700;
    }
    section,
    form {
      max-width: 52rem;
    }
    article {
      padding-block: 1.5rem;
      border-top: 1px solid var(--line);
    }
    .line {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr auto;
      gap: 0.25rem 1rem;
    }
    h2 {
      font-size: 1rem;
      font-weight: 700;
      line-height: inherit;
    }
    section ul {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin-top: 1rem;
    }
    li {
      width: 5rem;
    }
    .recent li {
      width: 12rem;
    }
    .recent a {
      text-decoration: none;
    }
    .recent li.lead {
      width: auto;
    }
    .btn {
      margin-top: 1.25rem;
    }
    @media (width < 48rem) {
      .layout {
        grid-template-columns: minmax(0, 1fr);
      }
      nav {
        display: flex;
        gap: 1.5rem;
        overflow-x: auto;
        scrollbar-width: none;
      }
      nav > * {
        flex: none;
      }
      .line {
        grid-template-columns: 1fr auto;
      }
      .recent li {
        width: calc(50% - 0.5rem);
      }
    }
  `,
})
export class Account {
  protected readonly cart = inject(Cart);
  protected readonly recent = inject(Recent);
  private readonly catalog = inject(Catalog);
  private readonly ui = inject(Ui);

  protected readonly tabs: { id: Tab; label: string }[] = [
    { id: 'orders', label: 'Orders' },
    { id: 'details', label: 'Details' },
    { id: 'recent', label: 'Recently viewed' },
  ];
  protected readonly tab = signal<Tab>('orders');
  protected readonly model = signal({ first: '', last: '', email: '', size: 'M', letters: false });
  protected readonly form = form(
    this.model,
    (f) => {
      required(f.first, { message: 'Enter your first name' });
      required(f.last, { message: 'Enter your last name' });
      required(f.email, { message: 'Enter your email address' });
      email(f.email, { message: 'This address looks incomplete' });
    },
    // Save to your backend here.
    {
      submission: { action: async () => this.ui.say('Details saved'), onInvalid: focusFirstError },
    },
  );

  protected find(slug: string) {
    return this.catalog.find(slug);
  }
}
