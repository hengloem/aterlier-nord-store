import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { form, FormField, FormRoot, minLength, required } from '@angular/forms/signals';
import { Product } from '../../core/models';
import { reviewsFor } from '../../core/data/reviews';
import { Ui } from '../../core/ui';
import { Stars } from '../../shared/controls';
import { FieldError, focusFirstError } from '../../shared/field-error';

@Component({
  selector: 'an-reviews',
  imports: [DatePipe, FieldError, FormField, FormRoot, Stars],
  template: `
    <div class="sum">
      <h2 class="title-m">Reviews</h2>
      <p class="score">{{ product().rating.toFixed(1) }}</p>
      <an-stars [value]="product().rating" />
      <p class="soft">{{ product().reviews }} reviews</p>
      <button
        type="button"
        class="btn ghost"
        [attr.aria-expanded]="writing()"
        (click)="writing.set(!writing())"
      >
        Write a review
      </button>
    </div>
    <div>
      @if (writing()) {
        <form class="form-grid" [formRoot]="form">
          <fieldset class="rate">
            <legend>Your rating</legend>
            @for (n of [1, 2, 3, 4, 5]; track n) {
              <button
                type="button"
                [attr.aria-pressed]="model().rating === n"
                [attr.aria-label]="n + ' out of 5'"
                (click)="rate(n)"
              >
                {{ n }}
              </button>
            }
          </fieldset>
          <label class="field"
            ><span>Name</span
            ><input class="input" autocomplete="given-name" [formField]="form.name" /><an-error
              [of]="form.name"
          /></label>
          <label class="field"
            ><span>What was it like to wear?</span
            ><textarea class="input" [formField]="form.text"></textarea><an-error [of]="form.text"
          /></label>
          <div><button class="btn" type="submit">Send review</button></div>
        </form>
      }
      <ul>
        @for (r of list(); track r.name + r.date) {
          <li>
            <an-stars [value]="r.rating" />
            <p>{{ r.text }}</p>
            <p class="soft by">{{ r.name }}, {{ r.date | date: 'd MMMM y' }}</p>
          </li>
        }
      </ul>
    </div>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: minmax(12rem, 1fr) 3.4fr;
      gap: 2.5rem clamp(2rem, 5vw, 5rem);
      padding-top: clamp(2.5rem, 5vw, 4.5rem);
      border-top: 1px solid var(--line);
    }
    .sum {
      display: grid;
      justify-items: start;
      align-content: start;
      gap: 0.4rem;
    }
    .score {
      font-size: 4rem;
      font-weight: 300;
      line-height: 1.2;
    }
    .btn {
      margin-top: 1rem;
    }
    li {
      display: grid;
      gap: 0.6rem;
      padding-block: 1.5rem;
      border-bottom: 1px solid var(--line);
    }
    li:first-child {
      padding-top: 0;
    }
    li:last-child {
      border: 0;
    }
    .by {
      font-size: var(--small);
    }
    form {
      margin-bottom: 2.5rem;
      padding: clamp(1.25rem, 3vw, 2.25rem);
      background: var(--well);
    }
    .rate {
      display: flex;
      gap: 0.5rem;
    }
    .rate legend {
      margin-bottom: 0.5rem;
      font-size: var(--small);
      color: var(--soft);
    }
    .rate button {
      width: 2.75rem;
      height: 2.75rem;
      border: 1px solid var(--soft);
      border-radius: 50%;
      font-weight: 700;
    }
    .rate button[aria-pressed='true'] {
      background: var(--ink);
      color: var(--paper);
      border-color: var(--ink);
    }
    @media (width < 60rem) {
      :host {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class Reviews {
  private readonly ui = inject(Ui);
  readonly product = input.required<Product>();
  protected readonly list = linkedSignal(() => reviewsFor(this.product()));
  protected readonly writing = signal(false);
  protected readonly model = signal({ rating: 5, name: '', text: '' });
  protected readonly form = form(
    this.model,
    (f) => {
      required(f.name, { message: 'Tell us what to call you' });
      required(f.text, { message: 'Write a sentence or two' });
      minLength(f.text, 12, { message: 'A little more, please' });
    },
    {
      submission: {
        onInvalid: focusFirstError,
        // Send the review to your backend here.
        action: async () => {
          this.list.update((all) => [
            { ...this.model(), date: new Date().toISOString().slice(0, 10) },
            ...all,
          ]);
          this.form().reset({ rating: 5, name: '', text: '' });
          this.writing.set(false);
          this.ui.say('Thank you for the review');
        },
      },
    },
  );

  protected rate(rating: number) {
    this.model.update((m) => ({ ...m, rating }));
  }
}
