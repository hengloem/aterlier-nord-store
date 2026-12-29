import { Component, computed, inject, signal } from '@angular/core';
import {
  applyWhen,
  email,
  form,
  FormField,
  FormRoot,
  pattern,
  required,
} from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { Cart } from '../../core/cart';
import { THEME } from '../../core/theme.config';
import { Price } from '../../shared/controls';
import { FieldError, focusFirstError } from '../../shared/field-error';
import { Icon } from '../../shared/icon';
import { Look } from '../../shared/look';
import { Totals } from './totals';

@Component({
  selector: 'an-checkout',
  imports: [FieldError, FormField, FormRoot, Icon, Look, Price, RouterLink, Totals],
  templateUrl: './checkout.html',
  styleUrl: './checkout.scss',
})
export class Checkout {
  protected readonly cart = inject(Cart);
  private readonly router = inject(Router);
  protected readonly methods = THEME.shipping.methods;
  protected readonly step = signal<1 | 2 | 3>(1);
  protected readonly placing = signal(false);
  protected readonly steps = ['Contact and address', 'Delivery', 'Payment'] as const;

  protected readonly address = signal({
    email: '',
    firstName: '',
    lastName: '',
    street: '',
    extra: '',
    postcode: '',
    city: '',
    country: THEME.shipping.countries[0],
  });
  protected readonly countries = THEME.shipping.countries;
  protected readonly payment = signal({
    method: 'provider' as 'provider' | 'transfer',
    terms: false,
  });

  protected readonly addressForm = form(
    this.address,
    (f) => {
      required(f.email, { message: 'We need an address for the confirmation' });
      email(f.email, { message: 'This address looks incomplete' });
      required(f.firstName, { message: 'Enter your first name' });
      required(f.lastName, { message: 'Enter your last name' });
      // Collecting in store does not need a street.
      applyWhen(
        f,
        () => this.cart.delivery() !== 'pickup',
        (a) => {
          required(a.street, { message: 'Enter street and number' });
          required(a.city, { message: 'Enter your town or city' });
          required(a.postcode, { message: 'Enter your postcode' });
          pattern(a.postcode, /^[A-Za-z0-9][A-Za-z0-9 -]{1,9}$/, {
            message: 'Letters and numbers only',
          });
        },
      );
    },
    { submission: { action: async () => this.go(2), onInvalid: focusFirstError } },
  );

  protected readonly paymentForm = form(
    this.payment,
    (f) => required(f.terms, { message: 'Please accept the terms to continue' }),
    { submission: { action: async () => this.place(), onInvalid: focusFirstError } },
  );

  protected readonly summary = computed(() => {
    const a = this.address();
    return [`${a.firstName} ${a.lastName}`, a.street, `${a.postcode} ${a.city}`, a.country]
      .filter((l) => l.trim())
      .join(', ');
  });
  protected readonly method = computed(() =>
    this.methods.find((m) => m.id === this.cart.delivery())!,
  );

  protected go(step: 1 | 2 | 3) {
    this.step.set(step);
    scrollTo({ top: 0, behavior: 'smooth' });
  }

  private async place() {
    this.placing.set(true);
    // Payment happens here: redirect to your provider or mount its hosted
    // fields. Card numbers should never pass through this application.
    const order = await this.cart.placeOrder(this.address().email);
    await this.router.navigate(['/order', order.id], { replaceUrl: true });
  }
}
