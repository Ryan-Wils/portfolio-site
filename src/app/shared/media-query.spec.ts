import { DOCUMENT } from '@angular/common';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { mediaQuery } from './media-query';

@Component({ selector: 'app-host', template: `{{ narrow() }}` })
class Host {
  readonly narrow = mediaQuery('(max-width: 900px)');
}

describe('mediaQuery', () => {
  let list: EventTarget & { matches: boolean };

  beforeEach(() => {
    list = Object.assign(new EventTarget(), { matches: true });
    const view = TestBed.inject(DOCUMENT).defaultView as Window;
    view.matchMedia = vi.fn().mockReturnValue(list);
  });

  it('reads the query after the first render and follows changes', async () => {
    const fixture = TestBed.createComponent(Host);
    expect(fixture.componentInstance.narrow()).toBe(false);

    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toBe('true');

    list.matches = false;
    list.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toBe('false');
  });

  it('stops listening when its owner is destroyed', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    fixture.destroy();

    list.matches = false;
    list.dispatchEvent(new Event('change'));
    expect(fixture.componentInstance.narrow()).toBe(true);
  });
});
