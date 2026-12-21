// On a phone held sideways the welcome card (title, intro, avatar choice and the two
// play buttons) ran 8 px past the top and the bottom of a 740x360 frame once it
// settled, so the lower play button sat partly off screen. It must fit every phone
// landscape frame whole, with both play buttons at least 44 px tall.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const FRAMES = [
  { width: 740, height: 360 },
  { width: 667, height: 375 },
  { width: 844, height: 390 },
  { width: 915, height: 412 },
] as const;

test('the welcome card fits phone landscape frames whole', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-pixel', 'frames are resized inside the test');
  await page.setViewportSize({ width: 412, height: 839 });
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await expect(page.locator('.welcome')).toBeVisible();
  const problems: string[] = [];
  for (const frame of FRAMES) {
    await page.setViewportSize(frame);
    const m = await page.evaluate(async () => {
      const welcome = document.querySelector('.welcome') as HTMLElement;
      // The card rises 24 px into place when it first shows; measure where it settles.
      await Promise.all(welcome.getAnimations().map((a) => a.finished));
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      const card = welcome.getBoundingClientRect();
      const buttons = [...document.querySelectorAll('.welcome .play-button')].map((b) =>
        b.getBoundingClientRect(),
      );
      return {
        top: card.top,
        bottom: card.bottom,
        buttons: buttons.map((b) => ({ height: b.height, bottom: b.bottom })),
      };
    });
    const at = `${frame.width}x${frame.height}`;
    if (m.top < 0) problems.push(`${at}: card top ${Math.round(m.top)} above the frame`);
    if (m.bottom > frame.height + 1) {
      problems.push(`${at}: card runs ${Math.round(m.bottom - frame.height)} px below the frame`);
    }
    for (const [i, b] of m.buttons.entries()) {
      if (b.height < 44) problems.push(`${at}: play button ${i + 1} is ${Math.round(b.height)} px`);
      if (b.bottom > frame.height + 1) problems.push(`${at}: play button ${i + 1} off the frame`);
    }
  }
  expect(problems, 'welcome card or play buttons outside the frame').toEqual([]);
});
