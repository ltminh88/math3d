// A phone held sideways (the installed app locks landscape) opened the world with the quest
// card unfolded, and the left HUD column ran far past the bottom of the frame: "Luyện tập
// hôm nay" and "Ôn theo bài" were off screen. The card now starts folded there and, folded,
// shows only its heading line, so both practice buttons sit inside the frame with nothing
// over their centre; opening the card brings back the title and the sticker book button.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN', hasTouch: true, isMobile: true });
test.describe.configure({ timeout: SLOW_TEST_MS });

const FRAMES = [
  { width: 740, height: 360 },
  { width: 667, height: 375 },
  { width: 844, height: 390 },
  { width: 915, height: 412 },
] as const;

async function reachable(page: Page, id: string) {
  return page.evaluate(async (buttonId) => {
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    const button = document.getElementById(buttonId) as HTMLElement;
    const r = button.getBoundingClientRect();
    const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    return {
      inside: r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1,
      covered: !(hit === button || button.contains(hit)),
      bottom: Math.round(r.bottom),
    };
  }, id);
}

for (const frame of FRAMES) {
  test(`${frame.width}x${frame.height}: both practice buttons are reachable`, async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile-pixel', 'phone landscape frames only');
    await page.setViewportSize(frame);
    await startPlaying(page);
    await expect(page.locator('#quest-card')).toHaveClass(/collapsed/);
    await expect(page.locator('#quest-toggle')).toBeVisible();
    await expect(page.locator('#quest-title')).toBeHidden();
    await expect(page.locator('#sticker-book-button')).toBeHidden();
    const problems: string[] = [];
    for (const id of ['open-daily', 'open-lesson']) {
      const m = await reachable(page, id);
      if (!m.inside) problems.push(`#${id}: outside the frame (bottom ${m.bottom})`);
      if (m.covered) problems.push(`#${id}: something covers its centre`);
    }
    expect(problems, 'practice buttons off the frame or covered').toEqual([]);

    await page.locator('#quest-toggle').tap();
    await expect(page.locator('#quest-card')).not.toHaveClass(/collapsed/);
    await expect(page.locator('#quest-title')).toBeVisible();
    await expect(page.locator('#sticker-book-button')).toBeVisible();
  });
}
