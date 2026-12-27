// On a small portrait phone the entry toast stood full-width over the
// question picture (the ruler, the clock) for its four seconds. It takes
// the guide card's place instead, and the guide waits hidden underneath.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { openLevel } from './phone-sideways-panel-faults';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'one touch project is enough');
});

for (const frame of [
  { width: 375, height: 553 },
  { width: 360, height: 640 },
])
  for (const skill of ['meas-ruler-read', 'clock-read-5min'])
    test(`${skill} at ${frame.width}x${frame.height}: the toast leaves the picture clear`, async ({
      page,
    }) => {
      await page.setViewportSize(frame);
      await openLevel(page, 'market', 'vi');
      await page.evaluate((s) => window.__levelSweep?.present(s, 3, 1), skill);
      const seen = await page.evaluate(() => {
        const toast = document.querySelector<HTMLElement>('#toast');
        if (!toast) throw new Error('no toast');
        toast.hidden = false;
        toast.textContent = 'Hôm nay bạn đã chơi phần này nhiều lần rồi, mình chơi phần khác nhé!';
        const box = (el: Element | null) => {
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return { top: r.top, bottom: r.bottom, left: r.left, right: r.right };
        };
        const guide = document.querySelector('.market-guide');
        return {
          toast: box(toast),
          scene: box(document.querySelector('.market-scene svg')),
          guideVisibility: guide ? getComputedStyle(guide).visibility : null,
        };
      });
      expect(seen.scene).not.toBeNull();
      const overlap =
        seen.toast &&
        seen.scene &&
        seen.toast.bottom > seen.scene.top &&
        seen.toast.top < seen.scene.bottom &&
        seen.toast.right > seen.scene.left &&
        seen.toast.left < seen.scene.right;
      expect(overlap).toBe(false);
      expect(seen.guideVisibility).toBe('hidden');
    });
