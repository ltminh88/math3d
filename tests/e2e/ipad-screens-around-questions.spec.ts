// iPads: the sticker book, the settings, the world map, the choice of the child and the English
// home. Words stood at 10–12 px, a page with fifteen stickers scrolled beside an empty screen, and
// the card of the region the child stands in broke its name into single words.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, pickProfile, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { GRADE1_NAME, GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'the frames are set by the test itself');
});

const FRAMES = [
  { width: 1194, height: 834 },
  { width: 1024, height: 694 },
  { width: 744, height: 1058 },
];

/** Words below 13 px and buttons a finger misses, inside `root`. */
const hardToUse = (page: Page, root: string) =>
  page.evaluate((selector) => {
    const all = [...document.querySelectorAll<HTMLElement>(`${selector} *`)].filter(
      (el) => el.checkVisibility() && !el.closest('svg'),
    );
    return all.flatMap((el) => {
      const words = [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue?.trim());
      const { fontSize } = getComputedStyle(el);
      const { width, height } = el.getBoundingClientRect();
      // A switch is as wide as a finger; its touch area is taller than what is drawn.
      const small = el.matches('button:not(.switch)') && Math.min(width, height) < 44;
      return [
        ...(words && Number.parseFloat(fontSize) < 13 ? [`${el.textContent}: ${fontSize}`] : []),
        ...(small ? [`${el.textContent}: ${Math.round(width)}x${Math.round(height)}`] : []),
      ];
    });
  }, root);

const scrolls = (page: Page) =>
  page.locator('#dialog-content').evaluate((el) => el.scrollHeight - el.clientHeight);

const speak = (page: Page, lang: string) =>
  page.addInitScript((l) => {
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: l }));
  }, lang);

for (const lang of ['vi', 'en'] as const) {
  test(`iPad, ${lang}: the screens around the questions are readable`, async ({ page }) => {
    await speak(page, lang);
    await startPlaying(page);

    await page.evaluate(() => window.__game?.openStickerBook());
    await waitDialogSettled(page);
    const tabs = page.locator('.sticker-tabs button');
    const dialog = page.locator('#dialog');
    for (const frame of FRAMES)
      await test.step(`sticker book ${frame.width}x${frame.height}`, async () => {
        await page.setViewportSize(frame);
        // The first four pages hold 8, 2, 7 and 15 stickers.
        for (const n of [0, 1, 2, 3]) {
          await tabs.nth(n).tap();
          expect(await hardToUse(page, '#dialog'), `page ${n + 1}`).toEqual([]);
          expect(await scrolls(page), `page ${n + 1}`).toBeLessThanOrEqual(1);
        }
        const before = await dialog.boundingBox();
        await tabs.last().tap();
        const progress = await dialog.boundingBox();
        expect(progress?.width).toBe(before?.width);
      });
    await page.locator('#dialog .dialog-close').tap();

    await page.locator('#settings').tap();
    await waitDialogSettled(page);
    for (const frame of FRAMES)
      await test.step(`settings ${frame.width}x${frame.height}`, async () => {
        await page.setViewportSize(frame);
        expect(await hardToUse(page, '#dialog')).toEqual([]);
        expect(await scrolls(page)).toBeLessThanOrEqual(1);
      });
    await page.locator('#dialog .dialog-close').tap();

    await page.locator('#open-map').tap();
    for (const frame of FRAMES)
      await test.step(`world map ${frame.width}x${frame.height}`, async () => {
        await page.setViewportSize(frame);
        expect(await hardToUse(page, '#world-map')).toEqual([]);
        // The name of the region on one line, as on every other card.
        const here = page.locator('.map-region:has(em) strong');
        await expect(here).toHaveCount(1);
        expect(await here.evaluate((el) => el.getClientRects().length)).toBe(1);
        expect((await here.boundingBox())?.height).toBeLessThan(28);
      });
  });

  test(`iPad, ${lang}: the choice of the child and the English home are readable`, async ({
    page,
  }) => {
    await speak(page, lang);
    await openAs(page, GRADE3_NAME);
    await page.locator('#play').tap();
    await page.locator('#settings').tap();
    await waitDialogSettled(page);
    await page.locator('#switch-player').tap();
    await expect(page.locator('#profile-picker')).toBeVisible();
    // The child who played last carries a badge, the smallest words of the screen.
    await expect(page.locator('.profile-last')).toBeVisible();
    for (const frame of FRAMES)
      await test.step(`the child ${frame.width}x${frame.height}`, async () => {
        await page.setViewportSize(frame);
        expect(await hardToUse(page, '#profile-picker')).toEqual([]);
      });
    await pickProfile(page, GRADE1_NAME);
    await expect(page.locator('#english-home')).toBeVisible();
    for (const frame of FRAMES)
      await test.step(`English home ${frame.width}x${frame.height}`, async () => {
        await page.setViewportSize(frame);
        expect(await hardToUse(page, '#english-home')).toEqual([]);
      });
  });
}
