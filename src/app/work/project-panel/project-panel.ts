import { NgOptimizedImage } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { ExternalLink } from '../../shared/external-link';
import { Project } from '../projects';

@Component({
  selector: 'app-project-panel',
  imports: [ExternalLink, NgOptimizedImage],
  templateUrl: './project-panel.html',
  styleUrl: './project-panel.scss',
})
export class ProjectPanel {
  readonly project = input.required<Project>();
  /** Emits the button that was pressed, so focus can return to it afterwards. */
  readonly enlarge = output<HTMLElement>();

  protected readonly isArtwork = computed(() => this.project().preview.kind === 'artwork');
  protected readonly caption = computed(
    () => `${this.project().name} ${this.isArtwork() ? 'brand artwork' : 'desktop homepage'}`,
  );
}
