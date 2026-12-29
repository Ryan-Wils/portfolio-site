import { DOCUMENT } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Contact } from './contact';

describe('Contact', () => {
  let fixture: ComponentFixture<Contact>;
  let host: HTMLElement;
  const writeText = vi.fn<(text: string) => Promise<void>>();

  beforeEach(async () => {
    writeText.mockReset();
    const view = TestBed.inject(DOCUMENT).defaultView as Window;
    Object.defineProperty(view.navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    fixture = TestBed.createComponent(Contact);
    host = fixture.nativeElement;
    await fixture.whenStable();
  });

  async function copy(): Promise<string | undefined> {
    host.querySelector('button')?.click();
    await fixture.whenStable();
    return host.querySelector('[role="status"]')?.textContent;
  }

  it('copies the email address and says so', async () => {
    writeText.mockResolvedValue();
    expect(await copy()).toBe('Email copied.');
    expect(writeText).toHaveBeenCalledWith('ryancwilson@live.co.uk');
  });

  it('offers another way when copying is blocked', async () => {
    writeText.mockRejectedValue(new Error('Blocked'));
    expect(await copy()).toContain('select the email address');
  });

  it('opens social links safely and announces the new tab', () => {
    const links = [...host.querySelectorAll<HTMLAnchorElement>('.socials a')];
    expect(links).toHaveLength(4);
    for (const link of links) {
      expect(link.target).toBe('_blank');
      expect(link.rel).toBe('noopener noreferrer');
      expect(link.textContent).toContain('(opens in a new tab)');
    }
  });
});
