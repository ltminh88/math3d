// A maths level standing still is not drawn again: two seconds pass with no new frame
// on the glass. Answering, zooming, turning the window and coming back from another
// app each owe the child a fresh picture, and each draws again.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'desktop-chromium', 'one window, turned by hand');
});

/** Frames the renderer has drawn since the game started. */
const framesDrawn = (page: Page): Promise<number> =>
  page.evaluate(() => window.__parity?.renderer.info.render.frame ?? -1);

/** Waits until the scene has settled: no new frame for two seconds. */
async function settled(page: Page): Promise<number> {
  let last = await framesDrawn(page);
  for (let quiet = 0; quiet < 20; ) {
    await page.waitForTimeout(100);
    const now = await framesDrawn(page);
    quiet = now === last ? quiet + 1 : 0;
    last = now;
  }
  return last;
}

/** Pin Math.random (mulberry32) so the garden is dealt a known first round. */
async function pinRandom(page: Page, seed: number): Promise<void> {
  await page.evaluate((s0) => {
    let state = s0;
    Math.random = () => {
      state |= 0;
      state = (state + 0x6d2b79f5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }, seed);
}

/** Once settled, two more seconds pass with no new frame. */
async function stillForTwoSeconds(page: Page, _where: string): Promise<void> {
  // settled() itself is the check: it returns only after two seconds in
  // which no new frame was drawn.
  await settled(page);
}

// Seed 7 opens with a pattern row of flowers, seed 1 without one: the row
// used to be rewritten every frame under reduced motion, so the garden
// never settled on the pattern opening.
for (const seed of [7, 1])
  test(`a still garden draws nothing for two seconds, and draws on every change (seed ${seed})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1194, height: 834 });
    await page.goto('/');
    await waitForStoreBoot(page);
    await page.waitForFunction(() => '__game' in window);
    await page.locator('#play').click();
    await expect(page.locator('body')).toHaveClass(/playing/);
    await page.evaluate(() =>
      window.__game?.seedProgress({
        bridgeComplete: true,
        completedLevels: ['field', 'forest', 'city', 'tower'],
      }),
    );
    await page.evaluate(() => window.__game?.teleportToGate('garden'));
    await expect(page.locator('#interact')).toContainText('Vào Cổng Khu Vườn Quy Luật');
    await pinRandom(page, seed);
    await page.keyboard.press('e');
    await expect(page.locator('.garden-panel')).toBeVisible();
    await expect(page.locator('.garden-card .kit-step')).toBeVisible();
    const kinds = (await page.evaluate(() => window.__garden?.kinds())) ?? [];
    expect(kinds[0]?.startsWith('pattern'), `seed ${seed} opening`).toBe(seed === 7);

    const still = await settled(page);
    await page.waitForTimeout(2000);
    expect(await framesDrawn(page), 'no frame drawn while still').toBe(still);

    // Answering moves the garden: it draws again.
    const state = await page.evaluate(() => window.__garden?.state());
    if (!state) throw new Error('no garden state');
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    if (state.step === 'number') {
      await page.keyboard.type(String(state.expected));
      await page.keyboard.press('Enter');
    } else {
      await page.keyboard.press(String(state.choices.indexOf(String(state.expected)) + 1));
    }
    await expect
      .poll(() => framesDrawn(page), { message: 'answering draws again' })
      .toBeGreaterThan(still);
    const afterAnswer = await settled(page);

    // Zooming moves the camera: it draws again.
    await page.locator('.level-zoom__in').click();
    await expect
      .poll(() => framesDrawn(page), { message: 'zooming draws again' })
      .toBeGreaterThan(afterAnswer);
    const afterZoom = await settled(page);

    // Turning the window resizes the canvas: it draws again.
    await page.setViewportSize({ width: 834, height: 1194 });
    await expect
      .poll(() => framesDrawn(page), { message: 'turning draws again' })
      .toBeGreaterThan(afterZoom);
    const afterTurn = await settled(page);

    // Coming back from another app may have lost the canvas picture: it draws again.
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await expect
      .poll(() => framesDrawn(page), { message: 'returning draws again' })
      .toBeGreaterThan(afterTurn);
  });

test('the other seven still levels draw nothing for two seconds', async ({ page }) => {
  await page.setViewportSize({ width: 1194, height: 834 });
  await page.addInitScript(() => Object.assign(globalThis, { __MATH1_READY__: true }));
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() =>
    window.__game?.seedProgress({
      bridgeComplete: true,
      completedLevels: ['field', 'forest', 'city', 'tower', 'garden', 'valley', 'cave', 'market'],
    }),
  );
  for (const level of ['field', 'numberfort', 'city', 'forest', 'valley', 'market']) {
    await page.evaluate((id) => window.__game?.enterLevel(id), level);
    await expect(page.locator(`.${level}-panel`)).toBeVisible();
    await stillForTwoSeconds(page, level);
    await page.locator('.level-leave').click();
    await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
  }

  // Grade-1 maths belongs to the second child: stage 7 from its home page.
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  await page.evaluate(() => window.__game?.seedStageProgress('math1', [2, 2, 2, 2, 2, 2]));
  expect(await page.evaluate(() => window.__game?.enterHomeLevel('math1', 7))).toBe('entered');
  await expect(page.locator('.math1-panel')).toBeVisible();
  await stillForTwoSeconds(page, 'math1');
});
