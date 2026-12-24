// iPads: the banknotes stand beside the question that asks to pick some of them, not below it, and
// the panel keeps its sides while a child answers. A layout that asked for the answer buttons let
// the panel jump from the right to the bottom of the screen the moment the answer was right.
import { test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'the frames are set by the test itself');
});

const FRAMES: Array<[number, number]> = [
  [1194, 834],
  [1024, 694],
  [744, 1058],
  [834, 1194],
];

test('the pick-the-notes panel stays in its place when the answer is right', async ({ page }) => {
  await startPlaying(page);
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.enterLevel('market' as never));
  await expect(page.locator('.market-panel')).toBeVisible();
  for (const [width, height] of FRAMES)
    await test.step(`${width}x${height}`, async () => {
      await page.setViewportSize({ width, height });
      const seen = await page.evaluate(() => {
        const at = (selector: string) => {
          const r = (document.querySelector(selector) as HTMLElement).getBoundingClientRect();
          return {
            left: Math.round(r.left),
            right: Math.round(r.right),
            top: r.top,
            bottom: r.bottom,
          };
        };
        const hook = window as unknown as {
          __levelSweep: {
            present(skill: string, seed: number, tier: number): Array<{ ids: string[] }>;
          };
        };
        const [step] = hook.__levelSweep.present('money-pick-notes', 1, 3);
        const look = () => ({
          panel: at('.market-panel'),
          notes: at('.market-panel .market-scene svg'),
          words: at('.market-panel .kit-step-card__story'),
        });
        const asking = look();
        for (const id of step?.ids ?? [])
          (document.querySelector(`.market-panel [data-choice="${id}"]`) as HTMLElement).click();
        (document.querySelector('.market-panel .kit-multi__done') as HTMLElement).click();
        const done = !!document.querySelector('.market-panel .kit-step--done');
        return { asking, done, answered: look() };
      });
      expect(seen.done).toBe(true);
      const sides = (r: { left: number; right: number }) => [r.left, r.right];
      expect(sides(seen.answered.panel)).toEqual(sides(seen.asking.panel));
      expect(sides(seen.answered.notes)).toEqual(sides(seen.asking.notes));
      // Beside the question, not under it.
      expect(seen.asking.notes.right).toBeLessThanOrEqual(seen.asking.words.left);
      expect(seen.asking.notes.top).toBeLessThan(seen.asking.words.bottom + 60);
    });
});
