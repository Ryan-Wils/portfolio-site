import {
  AfterViewInit, ChangeDetectorRef, Component, ElementRef, NgZone, OnDestroy,
  ViewChild, computed, inject, signal,
} from '@angular/core';
import { gsap } from 'gsap';
import { PROJECTS } from '../../data/projects.data';
import { ProjectRowComponent } from './project-row/project-row.component';

@Component({
  selector: 'app-projects',
  imports: [ProjectRowComponent],
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss'],
})
export class ProjectsComponent implements AfterViewInit, OnDestroy {
  public readonly projects = PROJECTS;
  public readonly selectedId = signal(this.projects[0].id);
  public readonly activeProject = computed(
    () => this.projects.find(project => project.id === this.selectedId())!,
  );
  public readonly orientation = signal<'horizontal' | 'vertical'>('vertical');
  @ViewChild('screenshotDialog') private dialog!: ElementRef<HTMLDialogElement>;
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly zone = inject(NgZone);
  private animation?: gsap.Context;
  private transitionLayer?: HTMLDivElement;
  private dialogMotion?: gsap.core.Tween;
  private layoutQuery?: MediaQueryList;
  private motionQuery?: MediaQueryList;
  private returnFocus?: HTMLElement;
  private previousOverflow = '';
  private readonly updateLayout = () => {
    this.orientation.set(this.layoutQuery?.matches ? 'horizontal' : 'vertical');
  };
  private readonly updateMotion = () => {
    this.clearTransition();
    if (this.motionQuery?.matches) {
      this.dialogMotion?.kill();
      gsap.set(this.dialog.nativeElement, { clearProps: 'transform,opacity' });
    }
  };

  public ngAfterViewInit(): void {
    this.layoutQuery = window.matchMedia('(max-width: 900px)');
    this.motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.updateLayout();
    this.layoutQuery.addEventListener('change', this.updateLayout);
    this.motionQuery.addEventListener('change', this.updateMotion);
    this.changeDetector.detectChanges();
  }

  private clearTransition(): void {
    this.animation?.revert();
    this.animation = undefined;
    this.transitionLayer?.remove();
    this.transitionLayer = undefined;
  }

  public selectProject(id: string): void {
    if (id === this.selectedId()) return;
    this.clearTransition();
    const previous = this.host.nativeElement.querySelector<HTMLElement>('#panel-' + this.selectedId() + ' .screenshot-button');
    const previousImage = previous?.querySelector('img');
    let layer: HTMLDivElement | undefined;
    if (!this.motionQuery?.matches && previous && previousImage) {
      layer = document.createElement('div');
      layer.className = 'project-transition';
      layer.setAttribute('aria-hidden', 'true');
      Object.assign(layer.style, {
        position: 'absolute', top: '0', left: '0', width: '100%',
        overflow: 'hidden', zIndex: '2', pointerEvents: 'none',
      });
      layer.style.height = previous.offsetHeight + 'px';
      layer.style.background = getComputedStyle(previous).backgroundColor;
      layer.style.padding = getComputedStyle(previous).padding;
      layer.style.boxSizing = 'border-box';
      layer.style.transform = previous.style.transform;
      layer.style.transformOrigin = 'center top';
      const snapshot = previousImage.cloneNode(true) as HTMLImageElement;
      const imageStyle = getComputedStyle(previousImage);
      Object.assign(snapshot.style, {
        width: '100%', height: '100%', objectFit: imageStyle.objectFit,
        objectPosition: imageStyle.objectPosition,
      });
      snapshot.alt = '';
      layer.append(snapshot);
    }
    this.selectedId.set(id);
    this.changeDetector.detectChanges();
    if (this.motionQuery?.matches) return;
    const image = this.host.nativeElement.querySelector('#panel-' + id + ' .preview-image');
    const panels = this.host.nativeElement.querySelector('.project-panels');
    if (image && layer && panels) {
      panels.append(layer);
      this.transitionLayer = layer;
      const outgoing = layer;
      this.zone.runOutsideAngular(() => {
        this.animation = gsap.context(() => {
          gsap.timeline({ onComplete: () => outgoing.remove() })
            .fromTo(outgoing, { clipPath: 'inset(0% 0% 0% 0%)' },
              { clipPath: 'inset(0% 0% 0% 100%)', duration: .65, ease: 'power3.inOut' })
            .fromTo(image, { xPercent: 6, scale: 1.035 },
              { xPercent: 0, scale: 1, duration: .8, ease: 'power3.out', clearProps: 'transform' }, 0);
        }, this.host.nativeElement);
      });
    }
  }

  public onTabKey(event: KeyboardEvent, index: number): void {
    const horizontal = this.orientation() === 'horizontal';
    const nextKey = horizontal ? 'ArrowRight' : 'ArrowDown';
    const previousKey = horizontal ? 'ArrowLeft' : 'ArrowUp';
    let next: number;
    if (event.key === nextKey) next = (index + 1) % this.projects.length;
    else if (event.key === previousKey) next = (index - 1 + this.projects.length) % this.projects.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = this.projects.length - 1;
    else return;
    event.preventDefault();
    const id = this.projects[next].id;
    this.selectProject(id);
    this.host.nativeElement.querySelector<HTMLButtonElement>('#tab-' + id)?.focus();
  }

  public openScreenshot(event: Event): void {
    this.returnFocus = event.currentTarget as HTMLElement;
    this.previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    this.dialog.nativeElement.showModal();
    if (!this.motionQuery?.matches) {
      this.zone.runOutsideAngular(() => {
        this.dialogMotion = gsap.fromTo(this.dialog.nativeElement,
          { opacity: 0, y: 18, scale: .975 },
          { opacity: 1, y: 0, scale: 1, duration: .35, ease: 'power3.out', clearProps: 'transform,opacity' });
      });
    }
  }

  public closeScreenshot(): void {
    this.dialog.nativeElement.close();
  }

  public onDialogClose(): void {
    this.dialogMotion?.kill();
    gsap.set(this.dialog.nativeElement, { clearProps: 'transform,opacity' });
    document.body.style.overflow = this.previousOverflow;
    this.returnFocus?.focus({ preventScroll: true });
    this.returnFocus = undefined;
  }

  public onDialogClick(event: MouseEvent): void {
    if (event.target !== this.dialog.nativeElement) return;
    const bounds = this.dialog.nativeElement.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) {
      this.closeScreenshot();
    }
  }

  public ngOnDestroy(): void {
    this.clearTransition();
    this.dialogMotion?.kill();
    this.layoutQuery?.removeEventListener('change', this.updateLayout);
    this.motionQuery?.removeEventListener('change', this.updateMotion);
    if (this.dialog?.nativeElement.open) {
      this.returnFocus = undefined;
      this.closeScreenshot();
      document.body.style.overflow = this.previousOverflow;
    }
  }
}
