import { Component, computed, input, Signal } from '@angular/core';
import { FieldTree } from '@angular/forms/signals';

/** First message of a field, once the visitor has left it or tried to submit. */
export function fieldError(field: () => FieldTree<unknown>): Signal<string | null> {
  return computed(() => {
    const state = field()();
    return state.touched() ? (state.errors()[0]?.message ?? null) : null;
  });
}

/** Use as `onInvalid` of a form: takes the visitor to the first field that needs attention. */
export function focusFirstError(form: FieldTree<unknown>) {
  form().errorSummary()[0]?.fieldTree().focusBoundControl();
}

/** Message under a form field: <an-error [of]="form.email" /> */
@Component({
  selector: 'an-error',
  template: `@if (error(); as e) {
    <em>{{ e }}</em>
  }`,
  styles: `
    :host {
      display: contents;
    }
    em {
      font-style: normal;
      font-size: var(--small);
      color: var(--rust);
    }
  `,
})
export class FieldError {
  readonly of = input.required<FieldTree<unknown>>();
  protected readonly error = fieldError(() => this.of());
}
