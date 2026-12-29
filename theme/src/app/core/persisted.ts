import { afterNextRender, DestroyRef, effect, inject, signal, WritableSignal } from '@angular/core';

const PREFIX = 'atelier-nord.';

/**
 * A signal that remembers its value in localStorage.
 *
 * The stored value is read after the first render, not before, so the page the
 * server prerendered and the page the browser hydrates are identical.
 * Call it from an injection context (a field initialiser is fine).
 *
 * Pass `merge` when the signal may change before the stored value has arrived.
 */
export function persisted<T>(
  key: string,
  initial: T,
  isValid: (v: unknown) => v is T,
  merge: (stored: T, current: T) => T = (stored) => stored,
): WritableSignal<T> {
  const state = signal(initial);
  const ready = signal(false);
  const name = PREFIX + key;

  const read = (combine: (stored: T, current: T) => T) => {
    try {
      const raw = localStorage.getItem(name);
      const value: unknown = raw === null ? null : JSON.parse(raw);
      if (isValid(value)) state.update((current) => combine(value, current));
    } catch {
      // Private mode or damaged data: keep the initial value.
    }
  };

  const destroyRef = inject(DestroyRef);
  afterNextRender(() => {
    read(merge);
    ready.set(true);
    // Keep several open tabs in step.
    const sync = (e: StorageEvent) => e.key === name && read((stored) => stored);
    addEventListener('storage', sync);
    destroyRef.onDestroy(() => removeEventListener('storage', sync));
  });

  effect(() => {
    const value = state();
    if (!ready()) return;
    try {
      localStorage.setItem(name, JSON.stringify(value));
    } catch {
      // Storage full or blocked: the session still works.
    }
  });

  return state;
}
