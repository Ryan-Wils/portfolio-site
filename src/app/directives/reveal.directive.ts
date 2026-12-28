import {
  AfterViewInit,
  Directive,
  ElementRef,
  NgZone,
  OnDestroy,
  inject,
  input,
} from '@angular/core';

/**
 * Reveals an element once it scrolls into view. Pairs with the global
 * `.reveal` / `.is-revealed` styles in styles.scss. Stagger siblings by
 * passing [appRevealDelay] in ms.
 */
@Directive({
  selector: '[appReveal]',
  host: { class: 'reveal' },
})
export class RevealDirective implements AfterViewInit, OnDestroy {
  public readonly delay = input(0, { alias: 'appRevealDelay' });

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);
  private io?: IntersectionObserver;

  public ngAfterViewInit(): void {
    const element = this.el.nativeElement;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      element.classList.add('is-revealed');
      return;
    }

    element.style.transitionDelay = `${this.delay()}ms`;

    this.zone.runOutsideAngular(() => {
      this.io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            this.io?.disconnect();
          }
        },
        { threshold: 0.15, rootMargin: '0px 0px -10% 0px' }
      );
      this.io.observe(element);
    });
  }

  public ngOnDestroy(): void {
    this.io?.disconnect();
  }
}
