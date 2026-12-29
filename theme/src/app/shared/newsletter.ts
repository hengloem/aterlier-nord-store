import { Component, signal } from '@angular/core';
import { email, form, FormField, FormRoot, required } from '@angular/forms/signals';
import { fieldError, focusFirstError } from './field-error';

@Component({
  selector: 'an-newsletter',
  imports: [FormField, FormRoot],
  template: `
    @if (done()) {
      <p role="status">Thank you. The next letter goes to {{ model().email }}.</p>
    } @else {
      <form [formRoot]="form">
        <label>
          <span class="visually-hidden">Email address</span>
          <input
            class="input"
            type="email"
            autocomplete="email"
            placeholder="Email address"
            [formField]="form.email"
            [attr.aria-invalid]="!!error()"
          />
        </label>
        <button class="btn" type="submit">Sign up</button>
        @if (error(); as e) {
          <em role="alert">{{ e }}</em>
        }
      </form>
    }
  `,
  styles: `
    form {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 0.5rem 1rem;
    }
    label {
      min-width: 0;
    }
    em {
      grid-column: 1 / -1;
      font-style: normal;
      font-size: var(--small);
      color: var(--rust);
    }
  `,
})
export class Newsletter {
  protected readonly model = signal({ email: '' });
  protected readonly done = signal(false);
  protected readonly form = form(
    this.model,
    (f) => {
      required(f.email, { message: 'Enter your email address' });
      email(f.email, { message: 'This address looks incomplete' });
    },
    {
      submission: {
        onInvalid: focusFirstError,
        // Send the address to your mailing list here.
        action: async () => this.done.set(true),
      },
    },
  );
  protected readonly error = fieldError(() => this.form.email);
}
