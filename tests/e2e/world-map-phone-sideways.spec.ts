// The big map on a phone held sideways: its title card used to lie on the market, so a child could
// not see that place, and the cards ran under the notch. Every place must be seen, beside the
// title, the list of stages and the close button, and all of them inside the screen.
import { type Page, test } from '@playwright/test';
import { allRegions } from '../../src/config/expansion-region-lookup';
import { computeWorldMapView } from '../../src/map/map-view-transform';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'phones held sideways, a touch screen');
});

/** `side`: the strip a notch reserves on both sides. */
const FRAMES = [
  { width: 640, height: 360, side: 0 },
  { width: 667, height: 331, side: 0 },
  { width: 667, height: 375, side: 0 },
  { width: 740, height: 360, side: 0 },
  { width: 812, height: 325, side: 50 },
  { width: 844, height: 390, side: 47 },
  { width: 932, height: 430, side: 59 },
] as const;

/** Half of a place's icon on the map (CSS px). */
const ICON = 11;

async function openMap(page: Page): Promise<void> {
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.locator('#open-map').tap();
  await expect(page.locator('#world-map')).toBeVisible();
  // The overlay pops in scaled up; measure it at rest.
  await page
    .locator('#world-map')
    .evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)));
}

for (const { side, ...size } of FRAMES)
  test(`${size.width}x${size.height}: every place on the map is seen`, async ({ page }) => {
    await page.setViewportSize(size);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setSafeAreaInsetsOverride', {
      insets: { left: side, right: side, bottom: side > 0 ? 21 : 0 },
    });
    await startPlaying(page);
    await openMap(page);
    const found: string[] = [];
    const cards: { name: string; left: number; right: number; top: number; bottom: number }[] = [];
    for (const name of ['.map-head', '.map-panel', '#close-map']) {
      const box = await page.locator(name).boundingBox();
      if (!box) throw new Error(`${name} is not shown`);
      const card = {
        name,
        left: box.x,
        right: box.x + box.width,
        top: box.y,
        bottom: box.y + box.height,
      };
      cards.push(card);
      if (card.left < side || card.right > size.width - side || card.bottom > size.height)
        found.push(`${name} leaves the screen or lies under the notch`);
    }
    const view = computeWorldMapView(size.width, size.height);
    for (const { id, center } of allRegions()) {
      const x = size.width / 2 + (center[0] - view.cx) * view.scale;
      const y = size.height / 2 + (center[1] - view.cz) * view.scale;
      if (x - ICON < side || y < ICON) found.push(`${id} lies under the notch or over the top`);
      for (const card of cards)
        if (
          x + ICON > card.left &&
          x - ICON < card.right &&
          y + ICON > card.top &&
          y - ICON < card.bottom
        )
          found.push(`${id} lies under ${card.name}`);
    }
    expect(found).toEqual([]);
  });
