// No word a child reads on the grade-1 page or on the guide's card of an
// English level is smaller than 13px on phones, and with the larger words
// neither the page scrolls sideways nor does the question cover the card.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'one touch project is enough');
});

const smallWords = (page: Page, root: string) =>
  page.evaluate((selector) => {
    const out: string[] = [];
    for (const el of document.querySelectorAll(`${selector} *`)) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const text = [...el.childNodes]
        .filter((n) => n.nodeType === 3)
        .map((n) => n.textContent?.trim())
        .join(' ')
        .trim();
      if (!text) continue;
      const size = parseFloat(getComputedStyle(el).fontSize);
      if (size < 13) out.push(`${el.className} ${size}px "${text.slice(0, 40)}"`);
    }
    return out;
  }, root);

const twoPictures = (page: Page) =>
  page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  );

for (const width of [320, 412, 694])
  test(`grade-1 page at ${width}px: no word under 13px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto('/');
    await page.waitForFunction(() => '__game' in window);
    await page.waitForFunction(
      () =>
        !!(document.querySelector('#profile-picker button') as HTMLElement | null)?.offsetParent,
    );
    await page.locator('#profile-picker button').nth(1).click();
    await page.waitForSelector('#english-home', { state: 'visible' });
    await page.waitForTimeout(1000);
    expect(await smallWords(page, '#english-home')).toEqual([]);
    const overflow = await page.evaluate(() => {
      const home = document.querySelector('#english-home');
      return home ? home.scrollWidth - home.clientWidth : -1;
    });
    expect(overflow).toBeLessThanOrEqual(0);
  });

const FRAMES = [
  [320, 640],
  [360, 640],
  [375, 553],
  [412, 740],
  [412, 915],
  [694, 740],
  [568, 320],
  [694, 390],
] as const;

for (const book of ['island', 'look', 'look-wb', 'look-ex'] as const)
  for (const lang of ['vi', 'en'] as const)
    test(`the guide of ${book} in ${lang}: no word under 13px, none behind the question`, async ({
      page,
    }) => {
      const card = book === 'island' ? 'island' : 'look';
      // The books with a gate of their own open without their pack.
      await page.addInitScript((language) => {
        Object.assign(globalThis, { __LOOK_WB_READY__: true, __LOOK_EX_READY__: true });
        localStorage.setItem('math3d.settings', JSON.stringify({ lang: language }));
      }, lang);
      await startPlaying(page);
      await page.evaluate(async () => {
        await window.__game?.seedProgress({
          bridgeComplete: true,
          completedLevels: ['island', 'look'],
        });
        const stars = Array.from({ length: 13 }, () => 2);
        await window.__game?.seedStageProgress('look', stars);
      });
      expect(await page.evaluate((id) => window.__game?.enterLevel(id), book)).toBe('entered');
      await expect(page.locator(`.${card}-panel.english-panel--asking`)).toBeVisible();
      for (const [width, height] of FRAMES) {
        const at = `${width}x${height}`;
        await page.setViewportSize({ width, height });
        await twoPictures(page);
        expect(await smallWords(page, `.${card}-guide`), at).toEqual([]);
        const gap = await page.evaluate((name) => {
          const box = (selector: string) =>
            (document.querySelector(selector) as Element).getBoundingClientRect();
          const guide = box(`.${name}-guide`);
          const panel = box(`.${name}-panel`);
          return Math.max(panel.top - guide.bottom, panel.left - guide.right);
        }, card);
        expect(gap, at).toBeGreaterThanOrEqual(2);
      }
    });
