import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, inject } from '@angular/core';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-about-me',
  templateUrl: './about-me.component.html',
  styleUrls: ['./about-me.component.scss'],
})
export class AboutMeComponent implements AfterViewInit, OnDestroy {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);
  private motion?: gsap.MatchMedia;

  public ngAfterViewInit(): void {
    this.zone.runOutsideAngular(() => {
      this.motion = gsap.matchMedia();
      this.motion.add('(prefers-reduced-motion: no-preference)', () => {
        const root = this.host.nativeElement;
        const name = root.querySelector('h1 span');
        const portrait = root.querySelector('.portrait');
        const photo = root.querySelector('.portrait img');
        const photoFrame = root.querySelector('.portrait-photo');
        if (!name || !portrait || !photo || !photoFrame) return;

        // Deep links remain readable without replaying the opening sequence.
        if (!window.location.hash && window.scrollY < 100) {
          gsap.timeline({ defaults: { ease: 'power3.out' } })
            .fromTo(name, { yPercent: 110 }, { yPercent: 0, duration: .85, clearProps: 'transform' })
            .fromTo(portrait,
              { clipPath: 'inset(100% 0% 0% 0%)' },
              { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, clearProps: 'clipPath' }, .12)
            .fromTo(photo, { scale: 1.18 }, { scale: 1.04, duration: 1.35 }, .12);
        } else {
          gsap.set(photo, { scale: 1.04 });
        }

        // The photograph moves inside its fixed frame; surrounding text stays still.
        gsap.fromTo(photoFrame, { yPercent: 0 }, {
          yPercent: -1.5, ease: 'none',
          scrollTrigger: {
            trigger: root.querySelector('#about')!, start: 'top top', end: 'bottom top',
            scrub: .65,
          },
        });
      }, this.host.nativeElement);
    });
  }

  public ngOnDestroy(): void {
    this.motion?.revert();
  }
}
