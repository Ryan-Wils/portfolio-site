import { DOCUMENT, IMAGE_LOADER } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { responsiveImageUrl } from '../shared/responsive-image';
import { PROJECTS } from './projects';
import { Work } from './work';

describe('Work', () => {
  let fixture: ComponentFixture<Work>;
  let host: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [{ provide: IMAGE_LOADER, useValue: responsiveImageUrl }],
    });
    const view = TestBed.inject(DOCUMENT).defaultView as Window;
    view.matchMedia = vi.fn().mockReturnValue(Object.assign(new EventTarget(), { matches: false }));
    fixture = TestBed.createComponent(Work);
    host = fixture.nativeElement;
    document.body.append(host);
    await fixture.whenStable();
  });

  afterEach(() => host.remove());

  const tab = (index: number) =>
    host.querySelectorAll<HTMLButtonElement>('[role="tab"]')[index] as HTMLButtonElement;
  const visiblePanels = () =>
    [...host.querySelectorAll<HTMLElement>('[role="tabpanel"]')]
      .filter((panel) => !panel.hidden)
      .map((panel) => panel.id);
  const press = async (index: number, key: string) => {
    tab(index).dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    await fixture.whenStable();
  };

  it('shows the first project to begin with', () => {
    expect(tab(0).getAttribute('aria-selected')).toBe('true');
    expect(visiblePanels()).toEqual([`panel-${PROJECTS[0].id}`]);
  });

  it('shows only the project that was clicked', async () => {
    tab(2).click();
    await fixture.whenStable();
    expect(tab(2).tabIndex).toBe(0);
    expect(tab(0).tabIndex).toBe(-1);
    expect(visiblePanels()).toEqual(['panel-the-cred-club']);
  });

  it('moves selection and focus with the arrow keys, wrapping at both ends', async () => {
    await press(0, 'ArrowUp');
    const last = PROJECTS.length - 1;
    expect(document.activeElement).toBe(tab(last));
    expect(visiblePanels()).toEqual([`panel-${PROJECTS[last]?.id}`]);

    await press(last, 'ArrowDown');
    expect(document.activeElement).toBe(tab(0));
  });

  it('jumps to the ends with Home and End and ignores other keys', async () => {
    await press(0, 'End');
    expect(document.activeElement).toBe(tab(PROJECTS.length - 1));
    await press(PROJECTS.length - 1, 'Home');
    expect(document.activeElement).toBe(tab(0));
    await press(0, 'ArrowRight');
    expect(visiblePanels()).toEqual([`panel-${PROJECTS[0].id}`]);
  });
});
