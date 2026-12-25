// The stones, corners and shapes of the valley are buttons laid over the drawn board. A hint or a
// remark makes the question panel higher, and the board moves up to make room for it: its buttons
// have to stand in their new places in the same moment. They used to follow one picture later, so
// a quick tap (or any tap on a slow tablet) landed where a stone had been and counted for nothing.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'the panel stands under the board there');
});

test('a hint moves the board and the buttons on it together', async ({ page }) => {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(async () => {
    await window.__game?.seedProgress({
      bridgeComplete: true,
      completedLevels: ['field', 'forest', 'city', 'tower', 'garden'],
    });
    window.__valleyPlan = [{ skillId: 'geo-midpoint', tier: 1 }];
    window.__game?.enterLevel('valley');
  });
  await expect(page.locator('.valley-panel[data-round="0"]')).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => window.__valley?.state().viewSettled), { timeout: 60_000 })
    .toBe(true);

  const tops = await page.evaluate(async () => {
    const stone = document.querySelector('.valley-target');
    const hint = document.querySelector<HTMLElement>('.valley-hint-button');
    if (!stone || !hint) throw new Error('no stone or no hint button');
    const top = () => Math.round(stone.getBoundingClientRect().top);
    /** Until the browser has laid out and drawn the next picture. */
    const drawn = () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          const after = new MessageChannel();
          after.port1.onmessage = () => resolve();
          after.port2.postMessage(null);
        });
      });
    /** Until the stone has stood still for ten pictures: where it stands then. */
    const atRest = async () => {
      for (let still = 0, last = top(); still < 10; ) {
        await drawn();
        still = top() === last ? still + 1 : 0;
        last = top();
      }
      return top();
    };
    const before = await atRest();
    hint.click();
    await drawn();
    const atOnce = top();
    return { before, atOnce, later: await atRest() };
  });
  expect(tops.later, 'the hint makes the board move up').toBeLessThan(tops.before);
  expect(tops.atOnce, 'the stone stands in its new place at once').toBe(tops.later);
});
