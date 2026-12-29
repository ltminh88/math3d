// LOOK books leak check: entering and leaving each of the three LOOK books
// (`look`, `look-wb`, `look-ex`) ten times through its own gate gives every
// geometry and texture back to the settled world baseline, and the page itself
// does not grow: DOM nodes and event listeners are counted over CDP after a
// garbage collection, visit 2 against visit 10 of each book. Entry is through
// the map path (`enterLevel`, the same lifecycle the gate opens); leaving is
// the real leave button. LOOK progress is seeded so the workbook and extra
// books are open. Read through `window.__game.memory()`.
import { type CDPSession, type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';
import { type RendererMemory, rendererMemory } from './settled-renderer-memory';
import { presser } from './two-profiles-stand-in';

// deviceScaleFactor 1 on every project: a leak does not depend on pixel
// density, and the tablet's factor 2 doubles SwiftShader's work per frame.
test.use({ locale: 'vi-VN', deviceScaleFactor: 1 });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const BOOKS = ['look', 'look-wb', 'look-ex'] as const;

/** DOM nodes and event listeners the page still holds, after a garbage collection. */
async function pageCounts(cdp: CDPSession): Promise<{ nodes: number; listeners: number }> {
  await cdp.send('HeapProfiler.collectGarbage');
  const { metrics } = await cdp.send('Performance.getMetrics');
  const read = (name: string): number => metrics.find((m) => m.name === name)?.value ?? -1;
  return { nodes: read('Nodes'), listeners: read('JSEventListeners') };
}

/** Renderer memory once it holds for three reads in a row. */
async function settledBaseline(page: Page): Promise<RendererMemory> {
  let last = await rendererMemory(page);
  for (let stable = 0, i = 0; stable < 3 && i < 120; i++) {
    await page.waitForTimeout(750);
    const now = await rendererMemory(page);
    stable = now.geometries === last.geometries && now.textures === last.textures ? stable + 1 : 0;
    last = now;
  }
  return last;
}

/** Enters the book through the map path and waits for its panel. */
async function enterBook(page: Page, book: (typeof BOOKS)[number]): Promise<void> {
  expect(await page.evaluate((id) => window.__game?.enterLevel(id), book)).toBe('entered');
  // locator().waitFor(), never page.waitForSelector(): a returned handle keeps
  // the element (and the level behind it) alive, so ten visits look like a leak.
  await page.locator('.look-panel').waitFor({ state: 'visible' });
  await expect
    .poll(() => page.evaluate(() => window.__game?.levelRunning()), { intervals: [100, 200, 300] })
    .toBe(true);
}

test('leaving each LOOK book frees its geometries, textures, nodes and listeners', async ({
  page,
}, info) => {
  const press = presser(info);
  // A leak does not depend on the viewport; a small one keeps SwiftShader
  // fast enough for thirty visits inside three minutes.
  await page.setViewportSize({ width: 640, height: 360 });
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(async () => {
    await window.__game?.seedProgress({ bridgeComplete: true });
    // Starter + Unit 1 at 2 stars opens workbook stage 1 and extra stage 1.
    await window.__game?.seedStageProgress('look', Array(10).fill(2));
  });

  // Settled baseline on the Look islet, before any book is entered: the world
  // keeps uploading geometries on first sight after a teleport, and that climb
  // is not a book leak (same reason as island-level-leak). settleCamera ends
  // the follow-camera glide at once; without it the climb ran 133 s here.
  // settledMemory's 40-frame reads are too slow on this scene, so the baseline
  // is three equal reads 750 ms apart instead.
  await page.evaluate(() => {
    window.__game?.teleportToGate('look');
    window.__game?.settleCamera();
  });
  await expect(page.locator('#interact')).toContainText('Vào Cổng Đảo Look');
  const baseline = await settledBaseline(page);
  expect(baseline.geometries).toBeGreaterThan(0);

  const cdp = await page.context().newCDPSession(page);
  await cdp.send('HeapProfiler.enable');
  await cdp.send('Performance.enable');

  for (const book of BOOKS) {
    let afterSecond: { nodes: number; listeners: number } | undefined;
    for (let visit = 0; visit < 10; visit++) {
      await enterBook(page, book);
      if (visit === 0) {
        // The book's diorama really drew: its geometries are above baseline,
        // so returning to baseline on leave is a real give-back, not a no-op.
        await expect
          .poll(async () => (await rendererMemory(page)).geometries, {
            message: `${book} geometries while inside`,
          })
          .toBeGreaterThan(baseline.geometries);
      }
      await press(page.locator('.level-leave'));
      await expect
        .poll(() => page.evaluate(() => window.__game?.levelRunning()), {
          intervals: [100, 200, 300],
        })
        .toBe(false);
      await expect
        .poll(() => rendererMemory(page), {
          message: `${book} visit ${visit + 1} geometries/textures`,
          intervals: [100, 200, 300],
        })
        .toEqual(baseline);
      if (visit === 1) afterSecond = await pageCounts(cdp);
    }
    const afterTenth = await pageCounts(cdp);
    if (!afterSecond) throw new Error(`${book}: the second visit was never counted`);
    expect(afterSecond.nodes).toBeGreaterThan(0);
    expect(
      afterTenth.listeners - afterSecond.listeners,
      `${book} event listeners visit 2 (${afterSecond.listeners}) -> visit 10 (${afterTenth.listeners})`,
    ).toBeLessThanOrEqual(20);
    expect(
      afterTenth.nodes - afterSecond.nodes,
      `${book} DOM nodes visit 2 (${afterSecond.nodes}) -> visit 10 (${afterTenth.nodes})`,
    ).toBeLessThanOrEqual(150);
  }
});
