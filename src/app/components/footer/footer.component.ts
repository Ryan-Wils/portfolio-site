import { Component, signal } from '@angular/core';

interface SocialLink {
  label: string;
  url: string;
}

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss'],
})
export class FooterComponent {
  public readonly email = 'ryancwilson@live.co.uk';
  public readonly year = new Date().getFullYear();
  public readonly copyStatus = signal('');
  public readonly socials: SocialLink[] = [
    { label: 'GitHub', url: 'https://github.com/Ryan-Wils' },
    {
      label: 'LinkedIn',
      url: 'https://www.linkedin.com/in/ryan-wilson-50717289/',
    },
    { label: 'Instagram', url: 'https://www.instagram.com/ryan_christian__/' },
    {
      label: 'Discord',
      url: 'https://discordapp.com/users/557939077383454731',
    },
  ];
  public async copyEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.email);
      this.copyStatus.set('Email copied.');
    } catch {
      this.copyStatus.set(
        'Could not copy. You can select the email address above.',
      );
    }
  }
}
