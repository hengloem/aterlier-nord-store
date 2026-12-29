import { Component, computed, inject, signal } from '@angular/core';
import {
  applyWhen,
  email,
  form,
  FormField,
  FormRoot,
  minLength,
  required,
} from '@angular/forms/signals';
import { Router } from '@angular/router';
import { Catalog } from '../../core/catalog';
import { Ui } from '../../core/ui';
import { FieldError, focusFirstError } from '../../shared/field-error';
import { Look } from '../../shared/look';

@Component({
  selector: 'an-sign-in',
  imports: [FieldError, FormField, FormRoot, Look],
  template: `
    <div class="pic">
      <an-look [product]="look" colour="fjord" [priority]="true" sizes="50vw" />
    </div>
    <div class="side">
      <h1 class="title-m">{{ isNew() ? 'Create an account' : 'Welcome back' }}</h1>
      <p class="soft">
        {{
          isNew()
            ? 'Follow your orders and keep your sizes in one place.'
            : 'Sign in to see your orders and saved pieces.'
        }}
      </p>
      <form class="form-grid" [formRoot]="form">
        @if (isNew()) {
          <label class="field"
            ><span>Name</span
            ><input class="input" autocomplete="name" [formField]="form.name" /><an-error
              [of]="form.name"
          /></label>
        }
        <label class="field"
          ><span>Email</span
          ><input
            class="input"
            type="email"
            autocomplete="email"
            [formField]="form.email" /><an-error [of]="form.email"
        /></label>
        <label class="field">
          <span>Password</span>
          <input
            class="input"
            type="password"
            [autocomplete]="isNew() ? 'new-password' : 'current-password'"
            [formField]="form.password"
          /><an-error [of]="form.password" />
        </label>
        <button type="submit" class="btn wide">{{ isNew() ? 'Create account' : 'Sign in' }}</button>
      </form>
      <p>
        {{ isNew() ? 'Already have one?' : 'New here?' }}
        <button type="button" class="link" (click)="switch()">
          {{ isNew() ? 'Sign in' : 'Create an account' }}
        </button>
      </p>
      <p class="note">Demo form. Nothing you type is stored or sent.</p>
    </div>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: 1fr 1fr;
      min-height: calc(100dvh - var(--header));
    }
    an-look {
      height: 100%;
      aspect-ratio: auto;
    }
    .side {
      align-self: center;
      display: grid;
      gap: 1.25rem;
      width: min(27rem, 100%);
      margin-inline: auto;
      padding: 2.5rem 1.25rem;
    }
    form {
      margin-top: 0.75rem;
    }
    .link {
      min-height: 2.75rem;
    }
    @media (width < 48rem) {
      :host {
        grid-template-columns: minmax(0, 1fr);
      }
      .pic {
        display: none;
      }
    }
  `,
})
export class SignIn {
  private readonly ui = inject(Ui);
  private readonly router = inject(Router);
  protected readonly look = inject(Catalog).find('fine-knit-turtleneck')!;
  protected readonly mode = signal<'in' | 'new'>('in');
  protected readonly isNew = computed(() => this.mode() === 'new');
  protected readonly model = signal({ name: '', email: '', password: '' });
  protected readonly form = form(
    this.model,
    (f) => {
      required(f.email, { message: 'Enter your email address' });
      email(f.email, { message: 'This address looks incomplete' });
      required(f.password, { message: 'Enter your password' });
      applyWhen(
        f,
        () => this.isNew(),
        (n) => {
          required(n.name, { message: 'Tell us your name' });
          minLength(n.password, 10, { message: 'Use at least 10 characters' });
        },
      );
    },
    {
      submission: {
        onInvalid: focusFirstError,
        // Connect your authentication service here.
        action: async () => {
          this.form().reset({ name: '', email: '', password: '' });
          this.ui.say('Signed in to the demo');
          await this.router.navigate(['/account']);
        },
      },
    },
  );

  protected switch() {
    this.mode.set(this.isNew() ? 'in' : 'new');
    this.form().reset();
  }
}
