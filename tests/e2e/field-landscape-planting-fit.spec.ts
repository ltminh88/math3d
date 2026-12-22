// Field level round 1 on a phone held sideways: every soil cell of the planting plot
// must sit inside the frame with nothing over its centre, so a tap plants it and the
// round reaches the answer step. The guide line must stay clear of the zoom buttons.
// Portrait phone and desktop frames keep their regular panel layout.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const LANDSCAPE = [
  { width: 740, height: 360 },
  { width: 844, height: 390 },
  { width: 915, height: 412 },
];

async function enterField(page: Page, width: number, height: number): Promise<void> {
  await page.setViewportSize({ width, height });
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.teleportToGate('field'));
  await page.locator('#interact').click();
  await page.waitForFunction(() => window.__field?.state().phase === 'planting');
  // Let the frame after the first HUD layout settle (measured by a ResizeObserver).
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 400))));
}

for (const { width, height } of LANDSCAPE) {
  test(`every planting cell is tappable at ${width}x${height} and the round reaches answering`, async ({
    page,
  }, info) => {
    await enterField(page, width, height);
    const state = await page.evaluate(() => window.__field?.state());
    if (!state) throw new Error('field state missing');
    const cells: { id: string; x: number; y: number; cover: string }[] = [];
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const id = `cell:${r}:${c}`;
        const cell = await page.evaluate((target) => {
          const p = window.__field?.point(target);
          if (!p) return null;
          const top = document.elementFromPoint(p.x, p.y);
          return { ...p, cover: top ? `${top.tagName}.${top.className}` : 'none' };
        }, id);
        if (!cell) throw new Error(`no screen point for ${id}`);
        cells.push({ id, ...cell });
      }
    }
    for (const cell of cells) {
      expect(cell.x, `${cell.id} centre x`).toBeGreaterThanOrEqual(0);
      expect(cell.x, `${cell.id} centre x`).toBeLessThanOrEqual(width);
      expect(cell.y, `${cell.id} centre y`).toBeGreaterThanOrEqual(0);
      expect(cell.y, `${cell.id} centre y`).toBeLessThanOrEqual(height);
      expect(cell.cover, `${cell.id} covered by`).toMatch(/CANVAS/);
    }

    // The guide line and the zoom buttons must not overlap.
    const speech = await page.locator('.field-speech').boundingBox();
    const zoom = await page.locator('.level-zoom').boundingBox();
    if (!speech || !zoom) throw new Error('speech or zoom box missing');
    const overlapX =
      Math.min(speech.x + speech.width, zoom.x + zoom.width) - Math.max(speech.x, zoom.x);
    const overlapY =
      Math.min(speech.y + speech.height, zoom.y + zoom.height) - Math.max(speech.y, zoom.y);
    expect(Math.min(overlapX, overlapY), 'speech/zoom overlap').toBeLessThanOrEqual(0);

    // Buttons keep finger size and the guide text stays readable.
    const sizes = await page.evaluate(() => {
      const heights = [...document.querySelectorAll('.field-tool, .level-zoom__button')].map((b) =>
        Math.round(b.getBoundingClientRect().height),
      );
      const fonts = [...document.querySelectorAll('.field-speech p, .field-tip')].map((b) =>
        Number.parseFloat(getComputedStyle(b).fontSize),
      );
      return { heights, fonts };
    });
    for (const h of sizes.heights) expect(h).toBeGreaterThanOrEqual(44);
    for (const f of sizes.fonts) expect(f).toBeGreaterThanOrEqual(13);

    // Plant every cell by tapping its centre; the round must reach the answer step.
    const touch = info.project.name !== 'desktop-chromium';
    for (const cell of cells) {
      if (touch) await page.touchscreen.tap(cell.x, cell.y);
      else await page.mouse.click(cell.x, cell.y);
      await page.waitForTimeout(120);
    }
    await page.waitForFunction(() => window.__field?.state().phase === 'answer', null, {
      timeout: 15_000,
    });
  });
}

test('portrait phone and desktop keep the regular field panel layout', async ({ page }) => {
  await enterField(page, 412, 839);
  const portrait = await page.locator('.field-panel').boundingBox();
  if (!portrait) throw new Error('panel box missing');
  expect(Math.round(portrait.x)).toBe(12);
  expect(Math.round(portrait.width)).toBe(388);
  expect(Math.round(839 - portrait.y - portrait.height)).toBe(12);

  await enterField(page, 1280, 720);
  await page.locator('.field-speech').evaluate(async (el) => {
    await Promise.all(el.getAnimations().map((pop) => pop.finished));
  });
  const desktop = await page.locator('.field-panel').boundingBox();
  const speech = await page.locator('.field-speech').boundingBox();
  if (!desktop || !speech) throw new Error('panel or speech box missing');
  expect(Math.round(desktop.width)).toBe(360);
  expect(Math.round(1280 - desktop.x - desktop.width)).toBe(16);
  expect(Math.round(desktop.y)).toBe(16);
  expect(Math.round(speech.width)).toBe(520);
});
