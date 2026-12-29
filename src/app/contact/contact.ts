import { DOCUMENT } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ExternalLink } from '../shared/external-link';

const SOCIAL_LINKS = [
  { label: 'GitHub', url: 'https://github.com/Ryan-Wils' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/ryan-wilson-50717289/' },
  { label: 'Instagram', url: 'https://www.instagram.com/ryan_christian__/' },
  { label: 'Discord', url: 'https://discord.com/users/557939077383454731' },
] as const;

@Component({
  selector: 'app-contact',
  imports: [ExternalLink],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class Contact {
  private readonly document = inject(DOCUMENT);

  protected readonly email = 'ryancwilson@live.co.uk';
  protected readonly year = new Date().getFullYear();
  protected readonly socialLinks = SOCIAL_LINKS;
  protected readonly copyStatus = signal('');

  protected async copyEmail(): Promise<void> {
    try {
      await this.document.defaultView?.navigator.clipboard.writeText(this.email);
      this.copyStatus.set('Email copied.');
    } catch {
      this.copyStatus.set('Could not copy. You can select the email address above.');
    }
  }
}
