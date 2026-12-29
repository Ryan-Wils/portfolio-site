import AxeBuilder from '@axe-core/playwright';
import { Locator, Page, expect, test } from '@playwright/test';
import { existsSync } from 'node:fs';

const WCAG_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function expectNoAccessibilityViolations(page: Page): Promise<void> {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_AA).analyze();
  expect(violations).toEqual([]);
}

const expectImageLoaded = (image: Locator) =>
  expect
    .poll(() =>
      image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0),
    )
    .toBe(true);

const bodyOverflow = (page: Page) => page.evaluate(() => getComputedStyle(document.body).overflowY);

test('is complete before JavaScript runs', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ryan Wilson');
  await expect(page.getByRole('tab')).toHaveCount(4);
  await expect(page.locator('#experience details')).toHaveCount(6);
  await context.close();
});

test('hydrates cleanly under its security policy and only talks to its own origin', async ({
  page,
  baseURL,
}) => {
  const problems: string[] = [];
  const otherOrigins: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error' || message.type() === 'warning') problems.push(message.text());
  });
  page.on('request', (request) => {
    const { origin, protocol } = new URL(request.url());
    if (protocol.startsWith('http') && origin !== baseURL) otherOrigins.push(origin);
  });
  await page.goto('/');
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute(
    'content',
    /^script-src 'self'( 'sha256-[\w+/]+=*')+$/,
  );
  await page.getByRole('tab', { name: /Exit95/ }).click();
  await expect(page.getByRole('tabpanel', { name: /Exit95/ })).toBeVisible();
  // Visitor tracking used to start three seconds after load. Make sure it never comes back.
  await page.waitForTimeout(3500);
  expect(otherOrigins).toEqual([]);
  expect(problems).toEqual([]);
});

test('unknown addresses return a real 404 page', async ({ page }) => {
  const response = await page.goto('/not-a-page');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
  await expectNoAccessibilityViolations(page);
});

test('keyboard access, work details, and contact tools', async ({ page, context }) => {
  const runtimeErrors: string[] = [];
  page.on('pageerror', (error) => runtimeErrors.push(error.message));
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();

  const job = page.locator('details').nth(1);
  await job.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(job).toHaveAttribute('open', '');
  await expect(job).toContainText('modular design system');
  await page.keyboard.press('Enter');
  await expect(job).not.toHaveAttribute('open');

  await page.getByRole('button', { name: 'Copy email address' }).click();
  await expect(page.getByRole('status')).toHaveText('Email copied.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('ryancwilson@live.co.uk');

  // The CV is not committed, so only check the download where the file exists.
  if (existsSync('public/assets/Ryan-Wilson-Resume.docx')) {
    const cv = await page.request.get('/assets/Ryan-Wilson-Resume.docx');
    expect(cv.status()).toBe(200);
  }
  expect(runtimeErrors).toEqual([]);
});

for (const width of [320, 390, 650, 768, 1024, 1440]) {
  test('usable layout and assets at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    for (const image of await page.locator('img:visible').all()) {
      await image.scrollIntoViewIfNeeded();
      await expectImageLoaded(image);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    expect(await page.locator('h1').count()).toBe(1);

    await page
      .getByRole('navigation', { name: 'Main navigation' })
      .getByRole('link', { name: 'Work', exact: true })
      .click();
    await expect(page).toHaveURL(/#work$/);
    await expect
      .poll(() =>
        page
          .locator('#work')
          .evaluate((element) => Math.round(element.getBoundingClientRect().top)),
      )
      .toBe(96);
    await expect(
      page
        .getByRole('navigation', { name: 'Main navigation' })
        .getByRole('link', { name: 'Work', exact: true }),
    ).toHaveAttribute('aria-current', 'location');
  });
}

for (const width of [390, 1440]) {
  test('accessible structure and contrast at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expectNoAccessibilityViolations(page);
  });
}

test('direct section links and reduced-motion preference', async ({ page }) => {
  await page.goto('/#experience');
  await expect
    .poll(() =>
      page
        .locator('#experience')
        .evaluate((element) => Math.round(element.getBoundingClientRect().top)),
    )
    .toBe(96);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe(
    'auto',
  );
});

test('email-copy failures give useful feedback', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: () => Promise.reject(new Error('Clipboard unavailable')),
      },
      configurable: true,
    });
  });
  await page.getByRole('button', { name: 'Copy email address' }).click();
  await expect(page.getByRole('status')).toContainText('You can select the email address above.');
});

test('returning to the top highlights About', async ({ page }) => {
  await page.goto('/#about');
  await page.getByRole('link', { name: /Back to top/ }).click();
  await expect.poll(() => page.evaluate(() => Math.round(scrollY))).toBe(0);
  await expect(
    page
      .getByRole('navigation', { name: 'Main navigation' })
      .getByRole('link', { name: 'About', exact: true }),
  ).toHaveAttribute('aria-current', 'location');
});

for (const width of [390, 1440]) {
  test('project selection and screenshot dialog at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const first = page.getByRole('tab', { name: /WhatTheVet/ });
    const exit95 = page.getByRole('tab', { name: /Exit95/ });
    await first.focus();
    await page.keyboard.press(width === 390 ? 'ArrowRight' : 'ArrowDown');
    await expect(exit95).toBeFocused();
    await expect(exit95).toHaveAttribute('aria-selected', 'true');
    const panel = page.getByRole('tabpanel', { name: /Exit95/ });
    await expect(panel).toBeVisible();
    await expect(page.getByRole('tabpanel')).toHaveCount(1);
    await expectImageLoaded(panel.locator('img'));
    await expect(panel).toContainText('React Native and Expo');

    const enlarge = page.getByRole('button', { name: 'Enlarge Exit95 artwork' });
    await enlarge.click();
    const dialog = page.getByRole('dialog', { name: 'Exit95 brand artwork' });
    await expect(dialog).toBeVisible();
    await expect(page.getByRole('button', { name: 'Close artwork' })).toBeFocused();
    expect(await bodyOverflow(page)).toBe('hidden');
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
    await expect(enlarge).toBeFocused();
    expect(await bodyOverflow(page)).toBe('visible');

    await exit95.focus();
    await page.keyboard.press('End');
    await expect(page.getByRole('tab', { name: /Avernic/ })).toBeFocused();
    await expectImageLoaded(page.getByRole('tabpanel').locator('img'));
    await page.keyboard.press('Home');
    await expect(first).toBeFocused();
    await expect(first).toHaveAttribute('aria-selected', 'true');
  });
}

test('screenshot closes by button and backdrop without losing focus', async ({ page }) => {
  await page.goto('/');
  const opener = page.getByRole('button', { name: 'View full screenshot for WhatTheVet' });
  await opener.click();
  await page.getByRole('button', { name: 'Close screenshot' }).click();
  await expect(opener).toBeFocused();
  await opener.click();
  await page.mouse.click(2, 2);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test('project switching respects reduced motion and survives fast changes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('tab', { name: /Exit95/ }).click();
  const image = page.getByRole('tabpanel').locator('img');
  expect(await image.evaluate((element) => getComputedStyle(element).transform)).toBe('none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.getByRole('tab', { name: /Avernic/ }).click();
  await page.getByRole('tab', { name: /WhatTheVet/ }).click();
  await page.getByRole('tab', { name: /Exit95/ }).click();
  await expect(page.getByRole('tabpanel', { name: /Exit95/ })).toBeVisible();
  await expect(page.getByRole('tabpanel')).toHaveCount(1);
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document
            .getAnimations()
            .filter((animation) => animation.effect?.pseudoElement?.startsWith('::view-transition'))
            .length,
      ),
    )
    .toBe(0);
});

test('changing motion preference during a transition leaves content usable', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('tab', { name: /Exit95/ }).click();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.getByRole('tabpanel', { name: /Exit95/ })).toBeVisible();
  await expect
    .poll(() =>
      page.locator('.portrait img').evaluate((element) => getComputedStyle(element).transform),
    )
    .toBe('none');
  await expect
    .poll(() =>
      page
        .getByRole('tabpanel')
        .locator('.screenshot-button')
        .evaluate((element) => getComputedStyle(element).transform),
    )
    .toBe('none');
  await page.getByRole('button', { name: 'Enlarge Exit95 artwork' }).click();
  await expect(page.getByRole('dialog', { name: 'Exit95 brand artwork' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Enlarge Exit95 artwork' })).toBeFocused();
});

test('project panels and the open dialog pass accessibility checks', async ({ page }) => {
  await page.goto('/');
  for (const name of ['Exit95', 'Cred Club', 'Avernic']) {
    await page.getByRole('tab', { name: new RegExp(name) }).click();
    await expectNoAccessibilityViolations(page);
  }
  await page.getByRole('button', { name: 'Enlarge Avernic screenshot' }).click();
  await expectNoAccessibilityViolations(page);
});

test('About leads the page and experience matches the supplied CV', async ({ page }) => {
  await page.goto('/');
  expect(
    await page
      .locator('main section')
      .evaluateAll((sections) => sections.map((section) => section.id)),
  ).toEqual(['about', 'work', 'experience']);
  await expect(page.getByRole('tab')).toHaveCount(4);
  const jobs = page.locator('#experience details');
  await expect(jobs).toHaveCount(6);
  await expect(jobs.nth(0)).toContainText('May 2025 – Present');
  await expect(jobs.nth(1)).toContainText('Feb 2023 – May 2025');
  await jobs.nth(2).locator('summary').click();
  await expect(jobs.nth(2)).toContainText('RxJS');
});

test('Contact is highlighted at the bottom of the page', async ({ page }) => {
  await page.goto('/#contact');
  await expect(
    page
      .getByRole('navigation', { name: 'Main navigation' })
      .getByRole('link', { name: 'Contact', exact: true }),
  ).toHaveAttribute('aria-current', 'location');
});

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(
    'project previews are single static images with ' + reducedMotion + ' motion',
    async ({ page }) => {
      await page.emulateMedia({ reducedMotion });
      await page.goto('/');
      for (const name of ['WhatTheVet', 'Exit95', 'Cred Club', 'Avernic']) {
        await page.getByRole('tab', { name: new RegExp(name) }).click();
        const panel = page.getByRole('tabpanel', { name: new RegExp(name) });
        await expect(panel.getByRole('img')).toHaveCount(1);
        await expectImageLoaded(panel.getByRole('img'));
        await expect(panel.getByRole('button', { name: /View full/ })).toBeVisible();
      }
    },
  );
}
