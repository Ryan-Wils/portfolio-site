import { NgOptimizedImage } from '@angular/common';
import { Component, ElementRef, computed, input, signal, viewChild } from '@angular/core';
import { Project } from '../projects';

@Component({
  selector: 'app-screenshot-dialog',
  imports: [NgOptimizedImage],
  templateUrl: './screenshot-dialog.html',
  styleUrl: './screenshot-dialog.scss',
})
export class ScreenshotDialog {
  readonly project = input.required<Project>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private opener?: HTMLElement;

  protected readonly isOpen = signal(false);
  protected readonly title = computed(() => {
    const { name, preview } = this.project();
    return `${name} ${preview.kind === 'artwork' ? 'brand artwork' : 'homepage'}`;
  });

  open(opener: HTMLElement): void {
    this.opener = opener;
    this.isOpen.set(true);
    this.dialog().nativeElement.showModal();
  }

  protected close(): void {
    this.dialog().nativeElement.close();
  }

  protected onClose(): void {
    this.isOpen.set(false);
    this.opener?.focus({ preventScroll: true });
    this.opener = undefined;
  }

  /** The dialog has no padding, so a click on the element itself can only be on its backdrop. */
  protected closeOnBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.close();
  }
}
