// A stage leaves its own last picture on the canvas. The page that lists the stages stood before
// it, and once the tablet was turned before a bare colour. Now the village comes back there, as
// one still picture: a page to choose from needs no moving scene behind it.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { GRADE1_NAME, GRADE3_NAME, openAs, type Press, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'one touch project is enough');
});

/** The last picture on the canvas: its number, and how many draw calls it took. */
const lastPicture = (page: Page) =>
  page.evaluate(() => {
    const { frame = 0, calls = 0 } = window.__parity?.renderer.info.render ?? {};
    return { frame, calls };
  });

/** How many pictures are drawn in half a second. */
async function picturesDrawn(page: Page): Promise<number> {
  const { frame } = await lastPicture(page);
  await page.waitForTimeout(500);
  return (await lastPicture(page)).frame - frame;
}

async function playAndLeave(page: Page, press: Press): Promise<void> {
  await press(page.locator('.english-home-card[data-stage="1"]'));
  await expect(page.locator('.island-panel')).toBeVisible();
  await press(page.locator('.level-leave'));
  await expect(page.locator('#english-home')).toBeVisible();
}

test('after a stage the village stands still behind the stages, however the tablet is held', async ({
  page,
}, info) => {
  const press = presser(info);
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  await expect.poll(async () => (await lastPicture(page)).calls).toBeGreaterThan(0);
  const village = (await lastPicture(page)).calls;

  await press(page.locator('.english-home-card[data-stage="1"]'));
  await expect(page.locator('.island-panel')).toBeVisible();
  // The two scenes are far enough apart to tell one's picture from the other's.
  await expect.poll(async () => (await lastPicture(page)).calls).toBeLessThan(village / 2);
  await press(page.locator('.level-leave'));
  await expect(page.locator('#english-home')).toBeVisible();
  await expect.poll(async () => (await lastPicture(page)).calls).toBeGreaterThan(village / 2);
  expect(await picturesDrawn(page)).toBe(0);

  const { frame } = await lastPicture(page);
  await page.setViewportSize({ width: 834, height: 1194 });
  await expect.poll(async () => (await lastPicture(page)).frame).toBeGreaterThan(frame);
  expect((await lastPicture(page)).calls).toBeGreaterThan(village / 2);
  await page.waitForTimeout(300);
  expect(await picturesDrawn(page)).toBe(0);

  await playAndLeave(page, press);
  await expect.poll(async () => (await lastPicture(page)).calls).toBeGreaterThan(village / 2);
  await page.waitForTimeout(300);

  // A tablet may drop the picture while another app is in front: coming back draws a new one.
  const away = (await lastPicture(page)).frame;
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect.poll(async () => (await lastPicture(page)).frame).toBeGreaterThan(away);
  expect(await picturesDrawn(page)).toBe(0);
});

test('on the way back to the menu the village moves again', async ({ page }, info) => {
  const press = presser(info);
  await openAs(page, GRADE3_NAME);
  await press(page.locator('#play-english'));
  await playAndLeave(page, press);
  await press(page.locator('#english-home-menu'));
  await expect(page.locator('#welcome')).toBeVisible();
  await expect.poll(() => picturesDrawn(page)).toBeGreaterThan(1);
  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);
  await expect.poll(() => picturesDrawn(page)).toBeGreaterThan(1);
});
