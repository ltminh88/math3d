// The field on low sideways phones: "Turn the plot" stood on three lines, the
// planting tip in a column about 100 px wide, and VLM's first card on nine
// lines. The words get a wider column and VLM's name stands in their line.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.describe.configure({ timeout: SLOW_TEST_MS });
test.use({ contextOptions: { reducedMotion: 'reduce' } });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'desktop-chromium', 'the frames are set by the test itself');
});

async function enterField(page: Page, width: number, height: number, lang: string) {
  await page.addInitScript(
    (l) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: l })),
    lang,
  );
  await page.setViewportSize({ width, height });
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.teleportToGate('field'));
  await page.locator('#interact').click();
  await page.waitForFunction(() => window.__field?.state().phase === 'planting');
  await page.waitForTimeout(600);
}

const linesOf = (page: Page, selector: string) =>
  page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) throw new Error(`${sel} missing`);
    const range = document.createRange();
    range.selectNodeContents(el);
    const tops = [...range.getClientRects()].map((r) => Math.round(r.top));
    return new Set(tops).size;
  }, selector);

test('the turn button stands on two lines at 667x331 in English', async ({ page }) => {
  await enterField(page, 667, 331, 'en');
  expect(await linesOf(page, '.field-tools .field-tool')).toBeLessThanOrEqual(2);
});

test('the planting tip stands in a wider column at 740x360', async ({ page }) => {
  await enterField(page, 740, 360, 'vi');
  expect(await linesOf(page, '.field-tip')).toBeLessThanOrEqual(5);
});

test("VLM's first card stands on five lines at 568x320 in English", async ({ page }) => {
  await enterField(page, 568, 320, 'en');
  expect(await linesOf(page, '.field-speech p')).toBeLessThanOrEqual(5);
  const overlap = await page.evaluate(() => {
    const box = (sel: string) => document.querySelector(sel)?.getBoundingClientRect();
    const speech = box('.field-speech');
    const panel = box('.field-panel');
    const zoom = box('.level-zoom');
    if (!speech || !panel || !zoom) throw new Error('field parts missing');
    const apart = (a: DOMRect, b: DOMRect) =>
      a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom;
    return { speechPanel: apart(speech, panel), zoomPanel: apart(zoom, panel) };
  });
  expect(overlap).toEqual({ speechPanel: true, zoomPanel: true });
});
