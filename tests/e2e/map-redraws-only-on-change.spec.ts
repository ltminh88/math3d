// The big map is a still picture with one pulsing circle round the child's arrow:
// drawing the whole map every frame made screenshots of it take a hundred seconds on
// a weak machine and heats the child's iPad. It redraws when something changes —
// the window, the chosen place, the progress — and for the pulse at most about ten
// times a second; with reduced motion the circle stands still and nothing redraws.
// Draws are counted by the radial gradient each whole-map draw begins with, on
// each map canvas separately. The corner minimap rests while the world is paused
// behind the big map or a dialog, and wakes when play resumes.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'desktop-chromium', 'sets its own window size');
});

type Counted = { __mapDraws: number; __minimapDraws: number };

async function startCountingDraws(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const counted = window as unknown as Counted;
    counted.__mapDraws = 0;
    counted.__minimapDraws = 0;
    const original = CanvasRenderingContext2D.prototype.createRadialGradient;
    CanvasRenderingContext2D.prototype.createRadialGradient = function (
      this: CanvasRenderingContext2D,
      ...args: [number, number, number, number, number, number]
    ) {
      if (this.canvas?.id === 'map-canvas') counted.__mapDraws += 1;
      if (this.canvas?.id === 'minimap-canvas') counted.__minimapDraws += 1;
      return original.apply(this, args);
    };
  });
  await page.setViewportSize({ width: 1000, height: 700 });
  await startPlaying(page);
}

async function openMapCountingDraws(page: Page): Promise<void> {
  await startCountingDraws(page);
  await page.locator('#open-map').click();
  await expect(page.locator('#world-map')).toBeVisible();
  await page.waitForTimeout(500); // The first draw, and any font arriving late.
}

const draws = (page: Page): Promise<number> =>
  page.evaluate(() => (window as unknown as Counted).__mapDraws);
const resetDraws = (page: Page): Promise<void> =>
  page.evaluate(() => {
    (window as unknown as Counted).__mapDraws = 0;
  });
const minimapDraws = (page: Page): Promise<number> =>
  page.evaluate(() => (window as unknown as Counted).__minimapDraws);
const resetMinimapDraws = (page: Page): Promise<void> =>
  page.evaluate(() => {
    (window as unknown as Counted).__minimapDraws = 0;
  });

/** Lets `ms` pass and at least 14 frames: the world looks at the minimap every sixth one, which on
 * a slow machine is less than once a second. */
async function letFramesPass(page: Page, ms: number): Promise<void> {
  await page.evaluate(
    (atLeast) =>
      new Promise<void>((resolve) => {
        const from = performance.now();
        let frames = 0;
        const next = (): void => {
          frames += 1;
          if (frames > 14 && performance.now() - from >= atLeast) resolve();
          else requestAnimationFrame(next);
        };
        requestAnimationFrame(next);
      }),
    ms,
  );
}

/** The minimap draws nothing in a still second, once it has settled. */
async function expectMinimapResting(page: Page, behind: string): Promise<void> {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    await resetMinimapDraws(page);
    await letFramesPass(page, 700);
    if ((await minimapDraws(page)) === 0) break;
  }
  await resetMinimapDraws(page);
  await letFramesPass(page, 1000);
  expect(await minimapDraws(page), `minimap draws behind ${behind}`).toBe(0);
}

async function expectMinimapDrawing(page: Page): Promise<void> {
  await resetMinimapDraws(page);
  await expect
    .poll(() => minimapDraws(page), { message: 'minimap draws while playing', timeout: 15000 })
    .toBeGreaterThan(0);
}

test.describe('with reduced motion', () => {
  test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });

  test('the open map draws nothing until something changes', async ({ page }) => {
    await openMapCountingDraws(page);
    // Wait for the map to be truly still first: a font arriving late redraws it
    // once, whenever that lands, and that draw is wanted.
    for (let attempt = 0; attempt < 10; attempt += 1) {
      await resetDraws(page);
      await page.waitForTimeout(700);
      if ((await draws(page)) === 0) break;
    }
    await resetDraws(page);
    await page.waitForTimeout(1000);
    expect(await draws(page), 'draws in a still second').toBe(0);

    // Choosing another place redraws, once the choice has landed.
    await page.locator('.map-region[aria-pressed="false"]').first().click();
    await expect
      .poll(() => draws(page), { message: 'draws after choosing a place' })
      .toBeGreaterThan(0);
    await resetDraws(page);
    await page.waitForTimeout(500);
    expect(await draws(page), 'draws after the choice settled').toBe(0);

    // A new window size redraws at that size, then stands still again.
    await page.setViewportSize({ width: 900, height: 650 });
    await expect.poll(() => draws(page), { message: 'draws after resizing' }).toBeGreaterThan(0);
    await expect
      .poll(
        () =>
          page.evaluate(() => {
            const canvas = document.getElementById('map-canvas') as HTMLCanvasElement;
            const dpr = Math.min(devicePixelRatio || 1, 2);
            return (
              canvas.width === Math.round(canvas.clientWidth * dpr) &&
              canvas.height === Math.round(canvas.clientHeight * dpr)
            );
          }),
        { message: 'the canvas is the new size' },
      )
      .toBe(true);
    await resetDraws(page);
    await page.waitForTimeout(500);
    expect(await draws(page), 'draws after the resize settled').toBe(0);
  });
});

test.describe('with motion allowed', () => {
  test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'no-preference' } });

  test('the pulsing circle redraws the map at most twelve times a second', async ({ page }) => {
    await openMapCountingDraws(page);
    await resetDraws(page);
    await page.waitForTimeout(1000);
    expect(await draws(page), 'draws in one second').toBeLessThanOrEqual(12);
  });
});

test.describe('the corner minimap', () => {
  test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });

  test('rests while the world is paused and wakes when play resumes', async ({ page }) => {
    await startCountingDraws(page);
    await expectMinimapDrawing(page);

    await page.locator('#open-map').click();
    await expect(page.locator('#world-map')).toBeVisible();
    await expectMinimapResting(page, 'the big map');
    // Turning the window while paused redraws the minimap once, at its new size.
    await page.setViewportSize({ width: 650, height: 700 });
    await expect
      .poll(() => minimapDraws(page), { message: 'minimap redraws at its new size' })
      .toBeGreaterThan(0);
    await expect
      .poll(
        () =>
          page.evaluate(() => {
            const canvas = document.getElementById('minimap-canvas') as HTMLCanvasElement;
            const dpr = Math.min(devicePixelRatio || 1, 2);
            return canvas.width === Math.round(canvas.clientWidth * dpr);
          }),
        { message: 'the minimap canvas is the new size' },
      )
      .toBe(true);
    await expectMinimapResting(page, 'the big map after resizing');
    await page.locator('#close-map').click();
    await expectMinimapDrawing(page);

    await page.setViewportSize({ width: 1000, height: 700 });
    await page.locator('#settings').click();
    await expect(page.locator('#dialog')).toBeVisible();
    await expectMinimapResting(page, 'settings');
    await page.locator('#close-dialog').click();
    await expectMinimapDrawing(page);

    await page.locator('#learn').click();
    await page.locator('#practice-all').click();
    await expect(page.locator('#dialog')).toBeVisible();
    await expectMinimapResting(page, 'the practice box');
    await page.locator('#close-dialog').click();
    await expectMinimapDrawing(page);
  });
});

test.describe('coming back from another app', () => {
  test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });

  test('both maps draw again when the page is shown again', async ({ page }) => {
    await openMapCountingDraws(page);
    await expectMinimapResting(page, 'the big map');
    // A browser may drop the picture of a canvas while another app is in front.
    await page.evaluate(() => {
      for (const id of ['map-canvas', 'minimap-canvas']) {
        const canvas = document.getElementById(id) as HTMLCanvasElement;
        canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
      }
    });
    await resetDraws(page);
    await resetMinimapDraws(page);
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await expect.poll(() => draws(page), { message: 'the big map draws again' }).toBeGreaterThan(0);
    await expect
      .poll(() => minimapDraws(page), { message: 'the minimap draws again' })
      .toBeGreaterThan(0);
  });
});
