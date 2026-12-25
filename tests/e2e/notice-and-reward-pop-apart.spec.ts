// On a low phone held sideways a notice stands where the "+10 XP" of a right answer floats up, and
// the one hid the other. While a notice is there the reward floats above it.
import { test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { STEP_CARD_LEVELS } from './phone-sideways-panel-faults';

test.use({ locale: 'vi-VN' });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the frames are set by the test itself');
});

const LEVELS = ['field', 'forest', 'city', 'tower', ...STEP_CARD_LEVELS];
const FRAMES = [
  [667, 331],
  [667, 375],
  [740, 360],
  [844, 340],
  [844, 390],
] as const;
const NOTICE = 'Hôm nay bạn đã chơi phần này nhiều lần rồi. Lần này chơi để ôn, không có xu nhé.';

test('a notice and the reward for a right answer never lie on each other', async ({ page }) => {
  test.setTimeout(SLOW_TEST_MS);
  await startPlaying(page);
  await page.evaluate(
    (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
    LEVELS,
  );
  const faults: string[] = [];
  for (const level of LEVELS) {
    await page.evaluate((l) => window.__game?.enterLevel(l as never), level);
    await expect(page.locator(`.${level}-panel`)).toBeVisible();
    for (const [width, height] of FRAMES) {
      await page.setViewportSize({ width, height });
      const over = await page.evaluate((words) => {
        const notice = document.querySelector('#toast') as HTMLElement;
        notice.textContent = words;
        notice.hidden = false;
        notice.style.animation = 'none';
        const pop = document.createElement('span');
        pop.className = 'reward-pop';
        pop.textContent = '+10 XP';
        pop.style.animation = 'none';
        document.querySelector('.level-layer')?.append(pop);
        const [a, b] = [notice.getBoundingClientRect(), pop.getBoundingClientRect()];
        const across = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const down = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        const inside = b.top >= 0 && b.left >= 0 && b.right <= innerWidth;
        pop.remove();
        notice.hidden = true;
        if (!inside) return 'the reward is off the screen';
        return across > 0 && down > 0 ? `${Math.round(across)}x${Math.round(down)} px` : null;
      }, NOTICE);
      if (over) faults.push(`${level} ${width}x${height}: ${over}`);
    }
    await page.locator('.level-leave').click();
    await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
  }
  expect(faults, faults.join('\n')).toEqual([]);
});
