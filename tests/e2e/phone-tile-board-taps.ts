// Laying tiles on a phone, where the board is a picture that fits the screen: what a child does
// with it. Shared by the spec for touch screens and the one for Safari's engine.
import type { Page } from '@playwright/test';
import { expect } from './legacy-live-save-fixtures';
import { openLevel } from './phone-sideways-panel-faults';

const TWO_SHAPES = 'meas-area-equal';

/** The smallest tile: 13 px on the lowest phone held sideways, 20 px on every phone held upright. */
const leastTile = (page: Page): number => {
  const { width, height } = page.viewportSize() ?? { width: 0, height: 0 };
  return width > height ? 13 : 20;
};

/** Width of one tile in each shape, and how much of the board lies outside the panel. */
function look(page: Page) {
  return page.locator('.workshop-panel').evaluate((panel, least) => {
    const frame = panel.getBoundingClientRect();
    const pictures = [...panel.querySelectorAll('.workshop-tile-picture')];
    const tiles = pictures.map((p) => [...p.querySelectorAll('.ws-tile')]);
    const boxes = tiles.flat().map((t) => t.getBoundingClientRect());
    return {
      sizes: tiles.map((t) => t[0]?.getBoundingClientRect().width ?? 0),
      outside: boxes.filter(
        (b) =>
          b.left < frame.left ||
          b.right > frame.right ||
          b.top < frame.top ||
          b.bottom > frame.bottom,
      ).length,
      small: boxes.filter((b) => b.width < least).length,
    };
  }, leastTile(page));
}

export async function layTilesOnAPhone(page: Page): Promise<void> {
  await openLevel(page, 'workshop', 'vi');
  await page.evaluate((skill) => window.__levelSweep?.present(skill, 1, 2), TWO_SHAPES);
  const placed = () => page.evaluate(() => window.__workshop?.state().tilesPlaced);
  const laid = page.locator('.workshop-tile-picture .ws-tile.tiled');
  await expect(page.locator('.workshop-tile-picture')).toHaveCount(2);

  // Both shapes whole, and a square centimetre as large in one as in the other.
  const { sizes, outside, small } = await look(page);
  expect({ outside, small }).toEqual({ outside: 0, small: 0 });
  expect(Math.abs((sizes[0] ?? 0) - (sizes[1] ?? 0))).toBeLessThan(0.5);

  // A tap lays the tile it falls on, in the other shape too; the same tap lifts it again.
  const tile = page.locator('.workshop-tile-picture').nth(1).locator('.ws-tile').nth(1);
  await tile.tap();
  await expect(laid).toHaveCount(1);
  expect(await placed()).toBe(1);
  await expect(tile).toHaveClass(/tiled/);
  await tile.tap();
  await expect(laid).toHaveCount(0);

  // The button, large enough for a finger, lays a row of the first shape.
  const row = page.locator('.workshop-place-row');
  expect((await row.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  await row.tap();
  await expect(laid).not.toHaveCount(0);
  expect(await laid.count()).toBe(await placed());
}
