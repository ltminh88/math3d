// Grade-1 maths level leak check: entering a stage from the younger child's own page and
// leaving it gives every geometry and texture back, ten visits over a few stages, and the
// page itself does not grow: DOM nodes and event listeners are counted over CDP after a
// garbage collection, visit 2 against visit 10. The stage cards are tapped for real; only
// the first stage of each block is open to a fresh child, so the visits rotate those.
//
// The baseline is the settled home page, village and all. The village stands behind this
// page and is drawn again when a stage is left (putVillageBehind in english-home.ts), and
// its geometries upload on first sight: measured on the maths page before any stage was
// entered, the count climbed 282 -> 289 while the page settled, with no level running.
// A raw baseline read before that climb finishes makes the first return look like a leak
// of a few geometries (283 -> 286, then flat for 20 visits); it is the village finishing
// its first draw behind the page, not the stage keeping anything. Settling first puts
// those geometries in the baseline, where they belong.
import { type CDPSession, type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { rendererMemory, settledMemory } from './settled-renderer-memory';
import { GRADE1_NAME, openAs, type Press, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

/** DOM nodes and event listeners the page still holds, after a garbage collection. */
async function pageCounts(cdp: CDPSession): Promise<{ nodes: number; listeners: number }> {
  await cdp.send('HeapProfiler.collectGarbage');
  const { metrics } = await cdp.send('Performance.getMetrics');
  const read = (name: string): number => metrics.find((m) => m.name === name)?.value ?? -1;
  return { nodes: read('Nodes'), listeners: read('JSEventListeners') };
}

/** Taps a stage card on the child's page, unfolding its block first if it is folded. */
async function enterStage(page: Page, press: Press, stage: number): Promise<void> {
  const card = page.locator(`.english-home-card[data-stage="${stage}"]`);
  if (!(await card.isVisible())) {
    const header = page.locator(
      `.english-home-block:has(> .english-home-block-cards > ` +
        `.english-home-card[data-stage="${stage}"]) > .english-home-block-header`,
    );
    await press(header);
    await card.waitFor({ state: 'visible' });
  }
  await press(card);
  // locator().waitFor(), never page.waitForSelector(): the handle that returns keeps the
  // element it found alive, and with it the whole stage behind it, so ten visits look
  // like thousands of leaked nodes. A locator holds nothing.
  await page.locator('.math1-panel .kit-step').waitFor({ state: 'visible' });
}

test('leaving a grade-1 stage frees its geometries, textures, nodes and listeners', async ({
  page,
}, info) => {
  const press = presser(info);
  await page.setViewportSize({ width: 1194, height: 810 });
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  await press(page.getByRole('button', { name: 'Toán', exact: true }));
  await expect(page.locator('.english-home-title')).toHaveText('Toán lớp 1');

  const baseline = await settledMemory(page);
  expect(baseline.geometries).toBeGreaterThan(0);

  const cdp = await page.context().newCDPSession(page);
  await cdp.send('HeapProfiler.enable');
  await cdp.send('Performance.enable');

  const stages = [1, 7, 13];
  let afterSecond: { nodes: number; listeners: number } | undefined;
  for (let visit = 0; visit < 10; visit++) {
    await enterStage(page, press, stages[visit % stages.length] ?? 1);
    await press(page.locator('.level-leave'));
    await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
    await expect
      .poll(() => rendererMemory(page), { message: `visit ${visit + 1} geometries/textures` })
      .toEqual(baseline);
    if (visit === 1) afterSecond = await pageCounts(cdp);
  }

  const afterTenth = await pageCounts(cdp);
  if (!afterSecond) throw new Error('the second visit was never counted');
  expect(afterSecond.nodes).toBeGreaterThan(0);
  expect(
    afterTenth.listeners - afterSecond.listeners,
    `event listeners visit 2 (${afterSecond.listeners}) -> visit 10 (${afterTenth.listeners})`,
  ).toBeLessThanOrEqual(20);
  expect(
    afterTenth.nodes - afterSecond.nodes,
    `DOM nodes visit 2 (${afterSecond.nodes}) -> visit 10 (${afterTenth.nodes})`,
  ).toBeLessThanOrEqual(150);
});
