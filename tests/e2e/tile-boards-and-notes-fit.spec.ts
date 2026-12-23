// The two-shape tiling board and the pick-notes question fit without
// scrolling on iPad frames (Safari bar shown or not) and 1280x720, in the
// asking state and with the third hint open. Phone portrait is measured by
// the sweep, not gated here.
import { type Page, test } from '@playwright/test';
import { expect, waitForStoreBoot } from './legacy-live-save-fixtures';

const FRAMES: Array<[number, number]> = [
  [744, 1133],
  [768, 1024],
  [810, 1080],
  [834, 1194],
  [1024, 768],
  [1133, 744],
  [1194, 834],
  [1280, 720],
  [744, 1058],
  [768, 950],
  [820, 1106],
  [834, 1120],
  [1024, 694],
  [1080, 735],
  [1133, 670],
  [1180, 746],
  [1194, 760],
];
const LEVELS: Array<[string, string[]]> = [
  ['workshop', ['meas-area-count', 'meas-area-equal']],
  ['market', ['money-pick-notes']],
];

async function boot(page: Page, lang: string): Promise<void> {
  await page.addInitScript((l) => {
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: l }));
  }, lang);
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() =>
    window.__game?.seedProgress({
      bridgeComplete: true,
      completedLevels: [
        'field',
        'forest',
        'city',
        'tower',
        'garden',
        'valley',
        'workshop',
        'cave',
        'market',
        'numberfort',
      ],
    }),
  );
}

test('tile boards and pick-notes fit iPad and 1280x720 without scrolling', async ({ page }) => {
  test.setTimeout(180_000);
  const bad: string[] = [];
  for (const lang of ['vi', 'en']) {
    await boot(page, lang);
    for (const [level, skills] of LEVELS) {
      await page.evaluate((r) => window.__game?.teleportToGate(r), level);
      await expect(page.locator('#interact')).toBeVisible();
      await page.locator('#interact').click();
      await expect(page.locator(`.${level}-panel`)).toBeVisible();
      for (const [width, height] of FRAMES) {
        if (lang === 'en' && width !== 1280 && width !== 1194) continue;
        await page.setViewportSize({ width, height });
        for (const skill of skills)
          for (const tier of [2, 3])
            for (const seed of [1, 2]) {
              const scroll = await page.evaluate(
                ([skillId, s, t, lvl]) => {
                  const hook = (
                    window as unknown as {
                      __levelSweep?: { present(a: string, b: number, c: number): unknown };
                    }
                  ).__levelSweep;
                  hook?.present(skillId as string, s as number, t as number);
                  const hint = document.querySelector(
                    `.${lvl}-hint-button`,
                  ) as HTMLButtonElement | null;
                  for (let k = 0; k < 3; k++) hint?.click();
                  const panel = document.querySelector(`.${lvl}-panel`) as HTMLElement;
                  return {
                    y: panel.scrollHeight - panel.clientHeight,
                    x: panel.scrollWidth - panel.clientWidth,
                  };
                },
                [skill, seed, tier, level],
              );
              if (scroll.y > 1 || scroll.x > 1)
                bad.push(
                  `${lang} ${skill} t${tier} s${seed} ${width}x${height}: ${scroll.y}/${scroll.x}`,
                );
            }
      }
      await page.locator('.level-leave').click();
      await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
    }
  }
  expect(bad).toEqual([]);
});
