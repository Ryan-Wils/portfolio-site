import {
  AfterViewInit,
  Component,
  OnDestroy,
  NgZone,
  inject,
  signal,
} from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: false,
})
export class AppComponent implements AfterViewInit, OnDestroy {
  public readonly activeSection = signal('');
  private readonly zone = inject(NgZone);
  private selectionFrame = 0;
  private readonly updateActiveSection = () => {
    this.selectionFrame = 0;
    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const readingLine = window.innerHeight * .2;
    const active = Array.from(document.querySelectorAll('section[id], footer[id]'))
      .find(section => {
        const bounds = section.getBoundingClientRect();
        return bounds.top <= readingLine && bounds.bottom > readingLine;
      });
    this.activeSection.set(atBottom ? 'contact' : active?.id ?? '');
  };
  private readonly scheduleSelection = () => {
    if (!this.selectionFrame) this.selectionFrame = requestAnimationFrame(this.updateActiveSection);
  };

  public ngAfterViewInit(): void {
    this.zone.runOutsideAngular(() => {
      window.addEventListener('scroll', this.scheduleSelection, { passive: true });
      window.addEventListener('resize', this.scheduleSelection);
      this.updateActiveSection();
    });
    // Eager sections make direct links available on the first visit.
    const fragment = window.location.hash.slice(1);
    if (fragment)
      document
        .getElementById(fragment)
        ?.scrollIntoView({ behavior: 'instant' });
  }

  public ngOnDestroy(): void {
    cancelAnimationFrame(this.selectionFrame);
    window.removeEventListener('scroll', this.scheduleSelection);
    window.removeEventListener('resize', this.scheduleSelection);
  }
}
