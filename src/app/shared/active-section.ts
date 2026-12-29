import { DOCUMENT } from '@angular/common';
import { DestroyRef, Signal, afterNextRender, inject, signal } from '@angular/core';

/** How far down the viewport a section must reach before it counts as the one being read. */
const READING_LINE = 0.2;

/**
 * Tracks which of the given sections is being read, as a signal of its id. The last section wins at
 * the bottom of the page, where it may be too short to reach the reading line. Call it in an
 * injection context.
 */
export function activeSection<Id extends string>(ids: readonly Id[]): Signal<Id | undefined> {
  const active = signal<Id | undefined>(undefined);
  const document = inject(DOCUMENT);
  const destroyRef = inject(DestroyRef);

  afterNextRender(() => {
    const view = document.defaultView;
    if (!view) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const atBottom = view.scrollY + view.innerHeight >= document.documentElement.scrollHeight - 2;
      const line = view.innerHeight * READING_LINE;
      const current = ids.find((id) => {
        const bounds = document.getElementById(id)?.getBoundingClientRect();
        return bounds !== undefined && bounds.top <= line && bounds.bottom > line;
      });
      active.set(atBottom ? ids.at(-1) : current);
    };
    const schedule = () => {
      frame ||= view.requestAnimationFrame(update);
    };

    update();
    view.addEventListener('scroll', schedule, { passive: true });
    view.addEventListener('resize', schedule);
    destroyRef.onDestroy(() => {
      view.cancelAnimationFrame(frame);
      view.removeEventListener('scroll', schedule);
      view.removeEventListener('resize', schedule);
    });
  });

  return active.asReadonly();
}
