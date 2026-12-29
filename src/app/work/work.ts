import { DOCUMENT } from '@angular/common';
import {
  ApplicationRef,
  Component,
  ElementRef,
  computed,
  inject,
  signal,
  viewChildren,
} from '@angular/core';
import { mediaQuery } from '../shared/media-query';
import { ProjectPanel } from './project-panel/project-panel';
import { PROJECTS } from './projects';
import { ScreenshotDialog } from './screenshot-dialog/screenshot-dialog';

@Component({
  selector: 'app-work',
  imports: [ProjectPanel, ScreenshotDialog],
  templateUrl: './work.html',
  styleUrl: './work.scss',
})
export class Work {
  private readonly app = inject(ApplicationRef);
  private readonly document = inject(DOCUMENT);
  private readonly tabs = viewChildren<ElementRef<HTMLButtonElement>>('tab');
  private readonly reducedMotion = mediaQuery('(prefers-reduced-motion: reduce)');
  private readonly stacked = mediaQuery('(max-width: 900px)');

  protected readonly projects = PROJECTS;
  protected readonly orientation = computed(() => (this.stacked() ? 'horizontal' : 'vertical'));
  protected readonly selectedId = signal(PROJECTS[0].id);
  protected readonly selectedProject = computed(
    () => PROJECTS.find(({ id }) => id === this.selectedId()) ?? PROJECTS[0],
  );

  protected select(id: string): void {
    if (id === this.selectedId()) return;

    const render = () => {
      this.selectedId.set(id);
      this.app.tick();
    };
    if (this.reducedMotion() || !this.document.startViewTransition) {
      render();
      return;
    }
    // A newer selection skips the running animation, which rejects `ready`. That is expected.
    this.document.startViewTransition(render).ready.catch(() => undefined);
  }

  protected moveSelection(event: KeyboardEvent, index: number): void {
    const [previousKey, nextKey] =
      this.orientation() === 'horizontal' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
    const last = PROJECTS.length - 1;
    const targets: Partial<Record<string, number>> = {
      [previousKey as string]: index === 0 ? last : index - 1,
      [nextKey as string]: index === last ? 0 : index + 1,
      Home: 0,
      End: last,
    };
    const project = PROJECTS[targets[event.key] ?? -1];
    if (!project) return;

    event.preventDefault();
    this.select(project.id);
    this.tabs()[PROJECTS.indexOf(project)]?.nativeElement.focus();
  }
}
