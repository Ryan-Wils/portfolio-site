import {
  AfterViewInit,
  Directive,
  ElementRef,
  NgZone,
  OnDestroy,
  inject,
} from '@angular/core';

/**
 * Gives a headline's letters a life of their own via per-letter
 * font-variation-settings on a variable font:
 * - an ambient "wibble": each letter's weight/width breathes on a slow sine
 *   wave, phase-offset per letter so a ripple rolls through the word;
 * - a cursor swell layered on top: letters near the pointer grow heavier and
 *   wider (pointer devices only).
 * Runs entirely outside Angular's zone; direct style writes, no bindings.
 * No-op under prefers-reduced-motion.
 */
@Directive({
  selector: '[appLetterSwell]',
})
export class LetterSwellDirective implements AfterViewInit, OnDestroy {
  /* Rest state — matches the .hero-letter CSS. */
  private static readonly REST_WGHT = 780;
  private static readonly REST_WDTH = 115;

  /* Ambient wibble: subtle, slow. */
  private static readonly AMBIENT_WGHT = 40;
  private static readonly AMBIENT_WDTH = 3.5;
  private static readonly AMBIENT_SPEED = 1.3; // rad/s (~4.8s cycle)
  private static readonly AMBIENT_PHASE = 0.65; // rad offset per letter

  /* Cursor swell. */
  private static readonly SWELL_WGHT = 120;
  private static readonly SWELL_WDTH = 10;
  private static readonly RADIUS = 220;
  private static readonly LERP = 0.12;

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);

  private letters: HTMLElement[] = [];
  private current: number[] = [];
  private target: number[] = [];
  private rafId = 0;
  private hasPointer = false;

  public ngAfterViewInit(): void {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    this.letters = Array.from(
      this.el.nativeElement.querySelectorAll<HTMLElement>('.hero-letter')
    );
    this.current = this.letters.map(() => 0);
    this.target = this.letters.map(() => 0);
    this.hasPointer = window.matchMedia('(hover: hover)').matches;

    this.zone.runOutsideAngular(() => {
      if (this.hasPointer) {
        window.addEventListener('pointermove', this.onMove, { passive: true });
      }
      this.rafId = requestAnimationFrame(this.tick);
    });
  }

  private readonly onMove = (event: PointerEvent): void => {
    for (let i = 0; i < this.letters.length; i++) {
      const rect = this.letters[i].getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      const proximity = 1 - Math.hypot(dx, dy) / LetterSwellDirective.RADIUS;
      this.target[i] = Math.max(0, proximity);
    }
  };

  private readonly tick = (now: number): void => {
    const t = (now / 1000) * LetterSwellDirective.AMBIENT_SPEED;

    for (let i = 0; i < this.letters.length; i++) {
      this.current[i] += (this.target[i] - this.current[i]) * LetterSwellDirective.LERP;
      const swell = this.current[i];
      const wave = Math.sin(t + i * LetterSwellDirective.AMBIENT_PHASE);

      const wght = Math.min(
        900,
        LetterSwellDirective.REST_WGHT +
          wave * LetterSwellDirective.AMBIENT_WGHT +
          swell * LetterSwellDirective.SWELL_WGHT
      );
      const wdth = Math.min(
        125,
        LetterSwellDirective.REST_WDTH +
          wave * LetterSwellDirective.AMBIENT_WDTH +
          swell * LetterSwellDirective.SWELL_WDTH
      );

      this.letters[i].style.fontVariationSettings = `'wght' ${wght.toFixed(0)}, 'wdth' ${wdth.toFixed(1)}`;
    }

    this.rafId = requestAnimationFrame(this.tick);
  };

  public ngOnDestroy(): void {
    cancelAnimationFrame(this.rafId);
    if (this.hasPointer) {
      window.removeEventListener('pointermove', this.onMove);
    }
  }
}
