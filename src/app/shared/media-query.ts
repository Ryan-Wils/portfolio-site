import { DOCUMENT } from '@angular/common';
import { DestroyRef, Signal, afterNextRender, inject, signal } from '@angular/core';

/**
 * Tracks a CSS media query as a signal. Reads `false` until the first browser render, so the
 * prerendered HTML and the first client render agree. Call it in an injection context.
 */
export function mediaQuery(query: string): Signal<boolean> {
  const matches = signal(false);
  const view = inject(DOCUMENT).defaultView;
  const destroyRef = inject(DestroyRef);

  afterNextRender(() => {
    const list = view?.matchMedia(query);
    if (!list) return;

    const update = () => matches.set(list.matches);
    update();
    list.addEventListener('change', update);
    destroyRef.onDestroy(() => list.removeEventListener('change', update));
  });

  return matches.asReadonly();
}
