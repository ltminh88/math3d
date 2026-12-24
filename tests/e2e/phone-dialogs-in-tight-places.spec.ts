// Dialogs on phones where room is short: beside a notch, on a very low upright phone, right under
// the close button. And a low window on a computer, which is not a phone and keeps its look.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the frames are set by the test itself');
  await openAs(page, GRADE3_NAME);
  await page.locator('#play').tap();
  await expect(page.locator('body')).toHaveClass(/playing/);
});

const heights = (page: Page, selector: string) =>
  page
    .locator(selector)
    .evaluateAll((all) => all.map((el) => Math.round(el.getBoundingClientRect().height)));
const letters = (page: Page, selector: string) =>
  page
    .locator(selector)
    .evaluateAll((all) => all.map((el) => Number.parseFloat(getComputedStyle(el).fontSize)));

test('a question has all the width a notch leaves', async ({ page }) => {
  await page.evaluate(() => window.__game?.openPracticeItem('div-rem-floor', 1, 3));
  await waitDialogSettled(page);
  const cdp = await page.context().newCDPSession(page);
  const PHONES = [
    { width: 844, height: 340, left: 59, right: 59 },
    { width: 740, height: 360, left: 40, right: 0 },
    { width: 667, height: 331, left: 0, right: 0 },
  ];
  for (const { width, height, left, right } of PHONES) {
    await page.setViewportSize({ width, height });
    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { left, right } });
    const dialog = await page.locator('#dialog').boundingBox();
    // The dialog stands in the middle of the screen, so both sides give up as much as the wider one.
    const free = width - 2 * Math.max(14, left, right);
    expect(Math.round(dialog?.width ?? 0), `${width}x${height}`).toBe(free);
  }
});

test('the close button takes every tap on it, whatever scrolls by underneath', async ({ page }) => {
  await page.locator('#settings').tap();
  await waitDialogSettled(page);
  for (const [width, height] of [
    [740, 360],
    [667, 331],
    [360, 640],
  ] as const) {
    await page.setViewportSize({ width, height });
    const taken = await page.locator('#close-dialog').evaluate((close) => {
      const { left, top, width: w, height: h } = close.getBoundingClientRect();
      const down = Array.from({ length: Math.floor(h) - 1 }, (_, i) => top + 1 + i);
      const rows = document.querySelector('#dialog-content') as HTMLElement;
      const places = Array.from({ length: 30 }, (_, i) => i * 10);
      return places.filter((scrolled) => {
        rows.scrollTop = scrolled;
        return down.some(
          (y) => document.elementFromPoint(left + w / 2, y)?.closest('button') !== close,
        );
      });
    });
    expect(taken, `${width}x${height}: scrolled so far another button takes a tap`).toEqual([]);
  }
});

test('a low upright phone: the badge of the last player leaves the face free', async ({ page }) => {
  await page.locator('#settings').tap();
  await waitDialogSettled(page);
  await page.locator('#switch-player').tap();
  await expect(page.locator('.profile-last')).toBeVisible();
  for (const [width, height] of [
    [360, 500],
    [375, 553],
  ] as const) {
    await page.setViewportSize({ width, height });
    const badge = await page.locator('.profile-last').boundingBox();
    const face = await page.locator('.profile-card.selected .profile-face').boundingBox();
    if (!badge || !face) throw new Error('the last player is not shown');
    expect(badge.y + badge.height, `${width}x${height}`).toBeLessThanOrEqual(face.y);
  }
});

test('the way on in the list of lessons and the words under the quiz', async ({ page }) => {
  await page.locator('#open-lesson').tap();
  await waitDialogSettled(page);
  for (const [width, height] of [
    [375, 667],
    [375, 553],
    [320, 568],
  ] as const) {
    await page.setViewportSize({ width, height });
    const [way = 0] = await heights(page, '.lesson-continue');
    expect(way, `${width}x${height}`).toBeGreaterThanOrEqual(44);
  }
  await page.locator('#dialog .dialog-close').tap();
  await page.evaluate(() => window.__game?.teleport(-3, 3.6));
  await page.locator('#interact').tap();
  await page.locator('#accept-quest').tap();
  await expect(page.locator('.answers .answer')).toHaveCount(3);
  for (const size of await letters(page, '.quiz-footer > span'))
    expect(size).toBeGreaterThanOrEqual(13);
});

test('a low window on a computer keeps its look', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 500 });
  await page.locator('#settings').tap();
  await waitDialogSettled(page);
  expect(await letters(page, '#dialog-title')).toEqual([29]);
});
