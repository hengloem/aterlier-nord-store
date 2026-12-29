import { Component, computed, input, signal } from '@angular/core';
import { email, form, FormField, FormRoot, minLength, required } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { FAQS, STORES, TEXT_PAGES } from '../core/data/content';
import { THEME } from '../core/theme.config';
import { FieldError, focusFirstError } from '../shared/field-error';
import { SizeTable } from '../shared/size-table';

@Component({
  selector: 'an-faq',
  imports: [RouterLink],
  template: `
    <header class="page-head">
      <h1 class="title-l">Questions</h1>
      <label class="field"
        ><span>Search the answers</span
        ><input
          #box
          type="search"
          class="input"
          placeholder="Returns, sizes, repair"
          (input)="text.set(box.value)"
      /></label>
    </header>
    <div class="wrap">
      @for (g of groups(); track g.group) {
        <section [attr.aria-label]="g.group">
          <h2 class="title-s">{{ g.group }}</h2>
          <div>
            @for (i of g.items; track i.q) {
              <details [open]="!!text()">
                <summary>{{ i.q }}</summary>
                <p class="soft">{{ i.a }}</p>
              </details>
            }
          </div>
        </section>
      } @empty {
        <p class="lead">
          No answer mentions “{{ text() }}”.
          <a class="link" routerLink="/contact">Ask us directly</a>.
        </p>
      }
    </div>
  `,
  styles: `
    .field {
      max-width: 26rem;
      margin-top: 1.5rem;
    }
    section {
      display: grid;
      grid-template-columns: 1fr 2.4fr;
      gap: 0 2rem;
      padding-block: 0.9rem;
      border-top: 1px solid var(--line);
    }
    h2 {
      padding-top: 0.8rem;
    }
    details + details {
      border-top: 1px solid var(--line);
    }
    summary {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      min-height: 3.75rem;
      font-size: 1.1rem;
      cursor: pointer;
      list-style: none;
    }
    summary::-webkit-details-marker {
      display: none;
    }
    summary::after {
      content: '';
      flex: none;
      width: 0.75rem;
      height: 0.75rem;
      background:
        linear-gradient(currentColor, currentColor) center / 100% 1px no-repeat,
        linear-gradient(currentColor, currentColor) center / 1px 100% no-repeat;
      transition: rotate 0.4s var(--ease);
    }
    [open] > summary::after {
      rotate: 135deg;
    }
    details p {
      max-width: 38rem;
      padding-bottom: 1.5rem;
    }
    @media (width < 48rem) {
      section {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class Faq {
  protected readonly text = signal('');
  protected readonly groups = computed(() => {
    const t = this.text().trim().toLowerCase();
    return FAQS.map((g) => ({
      ...g,
      items: g.items.filter((i) => `${i.q} ${i.a}`.toLowerCase().includes(t)),
    })).filter((g) => g.items.length);
  });
}

@Component({
  selector: 'an-contact',
  imports: [FieldError, FormField, FormRoot, RouterLink],
  template: `
    <header class="page-head">
      <h1 class="title-l">Contact</h1>
      <p>
        Write, call or come by. For quick answers, try the
        <a class="link" routerLink="/faq">questions page</a>.
      </p>
    </header>
    <div class="wrap layout">
      @if (sent()) {
        <p class="lead" role="status">
          Thank you, {{ name() }}. In a live shop we would answer within one working day.
        </p>
      } @else {
        <form class="form-grid" [formRoot]="form">
          <label class="field half"
            ><span>Name</span
            ><input class="input" autocomplete="name" [formField]="form.name" /><an-error
              [of]="form.name"
          /></label>
          <label class="field half"
            ><span>Email</span
            ><input
              class="input"
              type="email"
              autocomplete="email"
              [formField]="form.email" /><an-error [of]="form.email"
          /></label>
          <label class="field">
            <span>What is it about?</span>
            <select class="input" [formField]="form.topic">
              @for (t of topics; track t) {
                <option [value]="t">{{ t }}</option>
              }
            </select>
          </label>
          <label class="field"
            ><span>Message</span><textarea class="input" [formField]="form.message"></textarea
            ><an-error [of]="form.message"
          /></label>
          <div><button type="submit" class="btn">Send message</button></div>
        </form>
      }
      <address>
        <p>
          <a [href]="'mailto:' + contact.email">{{ contact.email }}</a>
        </p>
        <p>
          <a [href]="'tel:' + contact.phone.replaceAll(' ', '')">{{ contact.phone }}</a>
        </p>
        @for (l of contact.address; track l) {
          <p>{{ l }}</p>
        }
      </address>
    </div>
    <section class="wrap section" aria-labelledby="stores">
      <h2 id="stores" class="title-m">Stores</h2>
      <ul>
        @for (s of stores; track s.city) {
          <li>
            <h3 class="title-s">{{ s.city }}</h3>
            <p>{{ s.address.join(', ') }}</p>
            <p class="soft">{{ s.hours }}</p>
          </li>
        }
      </ul>
    </section>
  `,
  styles: `
    .layout {
      display: grid;
      grid-template-columns: 1.6fr 1fr;
      gap: 3rem clamp(2rem, 9vw, 10rem);
    }
    address {
      font-style: normal;
      font-size: 1.1rem;
      line-height: 1.9;
    }
    ul {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
      gap: 2rem;
      margin-top: 2rem;
    }
    li {
      display: grid;
      gap: 0.35rem;
      padding-top: 1.25rem;
      border-top: 1px solid var(--ink);
    }
    @media (width < 48rem) {
      .layout {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class Contact {
  protected readonly contact = THEME.contact;
  protected readonly stores = STORES;
  protected readonly topics = ['An order', 'Sizes and fit', 'A repair', 'Something else'];
  protected readonly sent = signal(false);
  protected readonly model = signal({ name: '', email: '', topic: 'An order', message: '' });
  protected readonly name = computed(() => this.model().name.split(' ')[0]);
  protected readonly form = form(
    this.model,
    (f) => {
      required(f.name, { message: 'Tell us your name' });
      required(f.email, { message: 'We need an address to answer to' });
      email(f.email, { message: 'This address looks incomplete' });
      required(f.message, { message: 'Write your message' });
      minLength(f.message, 10, { message: 'A little more detail helps us answer' });
    },
    // Post the message to your backend or form service here.
    { submission: { action: async () => this.sent.set(true), onInvalid: focusFirstError } },
  );
}

/** Delivery, privacy and terms. The text comes from core/data/content.ts, chosen by route data. */
@Component({
  selector: 'an-text-page',
  template: `
    @if (page(); as p) {
      <header class="page-head">
        <h1 class="title-l">{{ p.title }}</h1>
        <p>{{ p.intro }}</p>
      </header>
      <div class="wrap">
        @for (s of p.sections; track s.heading) {
          <section>
            <h2 class="title-s">{{ s.heading }}</h2>
            <div>
              @for (t of s.text; track t) {
                <p>{{ t }}</p>
              }
              @if (s.list) {
                <ul>
                  @for (l of s.list; track l) {
                    <li>{{ l }}</li>
                  }
                </ul>
              }
            </div>
          </section>
        }
      </div>
    }
  `,
  styles: `
    section {
      display: grid;
      grid-template-columns: 1fr 2.4fr;
      gap: 1rem 2rem;
      padding-block: 1.75rem;
      border-top: 1px solid var(--line);
    }
    section div {
      display: grid;
      gap: 0.9rem;
      max-width: 40rem;
    }
    li::before {
      content: '– ';
    }
    @media (width < 48rem) {
      section {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class TextPage {
  readonly text = input.required<string>();
  protected readonly page = computed(() => TEXT_PAGES[this.text()]);
}

@Component({
  selector: 'an-size-guide',
  imports: [SizeTable],
  template: `
    <header class="page-head">
      <h1 class="title-l">Size guide</h1>
      <p>
        Body measurements in centimetres. Measure over underwear, with the tape snug but not tight.
      </p>
    </header>
    <div class="wrap">
      <an-size-table />
      <dl>
        @for (m of how; track m.name) {
          <div>
            <dt>{{ m.name }}</dt>
            <dd class="soft">{{ m.text }}</dd>
          </div>
        }
      </dl>
    </div>
  `,
  styles: `
    dl {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
      gap: 2rem;
      margin-top: 3.5rem;
    }
    dl div {
      padding-top: 1.25rem;
      border-top: 1px solid var(--ink);
    }
    dt {
      font-weight: 700;
    }
  `,
})
export class SizeGuide {
  protected readonly how = [
    { name: 'Bust', text: 'Around the fullest part, with the tape level across your back.' },
    { name: 'Waist', text: 'Around the narrowest part, usually just above the navel.' },
    { name: 'Hip', text: 'Around the widest part, with your feet together.' },
    {
      name: 'Between sizes',
      text: 'Take the smaller size for a close fit and the larger one if you plan to wear a jumper underneath.',
    },
  ];
}
