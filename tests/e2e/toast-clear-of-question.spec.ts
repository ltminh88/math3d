// In a level, the replay toast and the XP pop must stay clear of the question,
// its picture, the answers, the number keys and the hint button at every frame
// the game is played at. Outside a level the toast keeps its island place.
import { test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'desktop-chromium', 'the frames are set by the test itself');
});

const LEVELS = [
  'field',
  'forest',
  'city',
  'tower',
  'valley',
  'garden',
  'cave',
  'market',
  'numberfort',
  'workshop',
];
const FRAMES: Array<[number, number]> = [
  [375, 667],
  [667, 331],
  [844, 340],
  [1194, 834],
  [1133, 670],
  [820, 1106],
  [768, 950],
  [1280, 720],
];
const TOAST = 'Hôm nay bạn đã chơi phần này nhiều lần rồi. Lần này chơi để ôn, không có xu nhé.';

test('toast and XP pop stay clear of every level question', async ({ page }) => {
  await startPlaying(page);
  await page.evaluate((text) => {
    const toast = document.querySelector('#toast') as HTMLElement;
    toast.textContent = text;
    toast.hidden = false;
    toast.style.animation = 'none';
  }, TOAST);
  const island = await page.evaluate(() => {
    const toast = document.querySelector('#toast') as HTMLElement;
    const r = toast.getBoundingClientRect();
    return { bottom: innerHeight - r.bottom, centre: r.left + r.width / 2 - innerWidth / 2 };
  });
  expect(Math.abs(island.bottom - 100)).toBeLessThanOrEqual(1);
  expect(Math.abs(island.centre)).toBeLessThanOrEqual(1);

  await page.evaluate(
    (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
    LEVELS,
  );
  const faults: string[] = [];
  for (const level of LEVELS) {
    await page.evaluate((l) => window.__game?.enterLevel(l as never), level);
    await expect(page.locator(`.${level}-panel, .reasoning-round`).first()).toBeVisible();
    for (const [width, height] of FRAMES) {
      await page.setViewportSize({ width, height });
      const found = await page.evaluate(
        ({ levelName, text }) => {
          const toast = document.querySelector('#toast') as HTMLElement;
          toast.textContent = text;
          toast.hidden = false;
          toast.style.animation = 'none';
          const reasoning = document.querySelector('.reasoning-round') as HTMLElement | null;
          const panel =
            reasoning && reasoning.getBoundingClientRect().height > 0
              ? reasoning
              : (document.querySelector(`.${levelName}-panel`) as HTMLElement | null);
          if (!panel) return ['no panel'];
          panel.querySelector('.reward-pop')?.remove();
          const pop = document.createElement('span');
          pop.className = 'reward-pop';
          pop.textContent = '+2 XP';
          pop.style.animation = 'none';
          (panel.closest('.level-layer') ?? panel).append(pop);
          const movers = [
            ['toast', toast],
            ['xp', pop],
          ] as const;
          const protectedEls = [
            ...panel.querySelectorAll(
              'button, svg, input, .hint-area, [class*="prompt"], [class*="question"], ' +
                '[class*="story"], [class*="scene"], [class*="equation"], [class*="choices"], ' +
                '[class*="answers"], [class*="pad"]',
            ),
          ].filter((el) => {
            if (el === pop || el.contains(pop)) return false;
            const r = el.getBoundingClientRect();
            const style = getComputedStyle(el);
            return (
              r.width > 0 &&
              r.height > 0 &&
              style.display !== 'none' &&
              style.visibility !== 'hidden'
            );
          });
          const out: string[] = [];
          for (const [name, mover] of movers) {
            const a = mover.getBoundingClientRect();
            if (a.left < 0 || a.top < 0 || a.right > innerWidth || a.bottom > innerHeight)
              out.push(
                `${name} outside ${Math.round(a.left)},${Math.round(a.top)}-${Math.round(a.right)},${Math.round(a.bottom)}`,
              );
            for (const el of protectedEls) {
              const b = el.getBoundingClientRect();
              const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
              const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
              if (w > 2 && h > 2)
                out.push(
                  `${name} over ${el.className.toString().slice(0, 48)} ${Math.round(w)}x${Math.round(h)}`,
                );
            }
          }
          return [...new Set(out)];
        },
        { levelName: level, text: TOAST },
      );
      for (const fault of found) faults.push(`${level} ${width}x${height}: ${fault}`);
    }
    await page.locator('.level-leave').click();
    await expect(page.locator('.game-shell')).not.toHaveClass(/in-level/);
  }
  expect(faults.slice(0, 40), `${faults.length} overlaps`).toEqual([]);
});
