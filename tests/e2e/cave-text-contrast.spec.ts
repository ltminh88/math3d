// The cave scene is nearly black, and the level's cards are half-clear cream: over the dark
// they turned mid-grey and their green text faded (VLM's speech card read at 1.6 : 1). Every
// text a child reads there keeps a contrast of at least 4.5 : 1, counted from the colours in
// use: the card's own colour laid over the scene behind it.
import { type Page, test } from '@playwright/test';
import { CAVE_COLORS } from '../../src/levels/cave/cave-layout';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'colours only, one browser is enough');
});

const MIN_CONTRAST = 4.5;
const TEXTS = [
  '.level-leave',
  '.cave-guide p',
  '.cave-progress',
  '.cave-panel .question-intro',
  '.cave-card .kit-step-card__story',
  '.cave-card .kit-step__prompt',
  '.cave-hint-button',
];

async function enterCave(page: Page): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').tap();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() =>
    window.__game?.seedProgress({
      bridgeComplete: true,
      completedLevels: ['field', 'forest', 'city', 'tower', 'garden', 'valley', 'workshop'],
    }),
  );
  expect(await page.evaluate(() => window.__game?.enterLevel('cave'))).toBe('entered');
  await expect(page.locator('.cave-card .kit-step-card')).toBeVisible({ timeout: 30_000 });
}

/** Contrast of each visible text against its backgrounds laid over `scene` (0xRRGGBB). */
function contrasts(page: Page, scene: number) {
  return page.evaluate(
    ({ selectors, scene }) => {
      type Rgba = [number, number, number, number];
      const parse = (css: string): Rgba => {
        const [r = 0, g = 0, b = 0, a = 1] = (css.match(/[\d.]+/g) ?? []).map(Number);
        return [r, g, b, a];
      };
      const over = (top: Rgba, under: Rgba): Rgba => {
        const mix = (i: 0 | 1 | 2) => top[i] * top[3] + under[i] * (1 - top[3]);
        return [mix(0), mix(1), mix(2), 1];
      };
      const light = ([r, g, b]: Rgba) => {
        const part = (v: number) => {
          const s = v / 255;
          return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
        };
        return 0.2126 * part(r) + 0.7152 * part(g) + 0.0722 * part(b);
      };
      return selectors.map((selector) => {
        const el = [...document.querySelectorAll<HTMLElement>(selector)].find((node) =>
          node.checkVisibility(),
        );
        if (!el) return { selector, ratio: null };
        const layers: Rgba[] = [];
        for (let node: HTMLElement | null = el; node; node = node.parentElement) {
          if (node.classList.contains('level-layer')) break;
          layers.unshift(parse(getComputedStyle(node).backgroundColor));
        }
        const behind = layers.reduce((under, layer) => over(layer, under), [
          scene >> 16,
          (scene >> 8) & 255,
          scene & 255,
          1,
        ] as Rgba);
        const text = over(parse(getComputedStyle(el).color), behind);
        const [hi = 0, lo = 0] = [light(text), light(behind)].sort((a, b) => b - a);
        return { selector, ratio: Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100 };
      });
    },
    { selectors: TEXTS, scene },
  );
}

test('the cave cards stay readable over the dark scene', async ({ page }) => {
  await enterCave(page);
  for (const [width, height] of [
    [390, 844],
    [834, 1194],
  ] as const) {
    await page.setViewportSize({ width, height });
    // Buttons change colour over 0.15 s, and the first frames of the scene are slow.
    await expect(async () => {
      const faint = (await contrasts(page, CAVE_COLORS.background)).filter(
        ({ ratio }) => ratio === null || ratio < MIN_CONTRAST,
      );
      expect(faint, `${width}x${height}`).toEqual([]);
    }).toPass({ timeout: 15_000 });
  }
});
