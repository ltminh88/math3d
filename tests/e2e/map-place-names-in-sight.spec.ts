// The big map writes a name under each place, where the window leaves room for names. In half of an
// iPad's screen the panel with the stages could hide a name while the place itself stood clear of
// it: a child then sees a house and cannot read whose it is. The panel cuts nothing off either, in
// both languages, also when the child stands at a gate and at a place that is still shut.
import { type Page, test } from '@playwright/test';
import { allRegions } from '../../src/config/expansion-region-lookup';
import { computeWorldMapView, mapShowsLabels } from '../../src/map/map-view-transform';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'sets its own frames');
});

const FRAMES = [
  [320, 568],
  [375, 553],
  [390, 664],
  [412, 839],
  [740, 360],
  [844, 390],
  // Half of an 11-inch iPad beside another app.
  [592, 810],
  // iPads upright, where the panel is an older one that scrolls as a whole.
  [744, 1058],
  [834, 1194],
] as const;
const SCROLLS_AS_A_WHOLE = 744;
/** The foot of a name, from the middle of its place: src/map/map-name-pill.ts. */
const NAME_FOOT = 32;

/** The places whose name, or whose middle, lies under the panel. */
async function placesUnderThePanel(page: Page, width: number, height: number): Promise<string[]> {
  const panel = await page.locator('.map-panel').boundingBox();
  if (!panel) throw new Error('no map panel');
  const view = computeWorldMapView(width, height);
  return allRegions()
    .filter(({ center: [x, z] }) => {
      const across = width / 2 + (x - view.cx) * view.scale;
      const down = height / 2 + (z - view.cz) * view.scale;
      return (
        across > panel.x &&
        across < panel.x + panel.width &&
        down + NAME_FOOT > panel.y &&
        down < panel.y + panel.height
      );
    })
    .map(({ id }) => id);
}

/** Runs in the page. Whether the panel, or its part under the places, holds more than it shows. */
const cutOffInPage = (): boolean =>
  ['.map-panel', '.map-detail'].some((selector) => {
    const box = document.querySelector(selector);
    return !box || box.scrollHeight > box.clientHeight + 1;
  });

for (const lang of ['vi', 'en'] as const)
  test(`the names of the places stand clear of the panel (${lang})`, async ({ page }) => {
    await page.addInitScript(
      (chosen) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: chosen })),
      lang,
    );
    await startPlaying(page);
    await page.evaluate(async () => {
      await window.__game?.seedProgress({ bridgeComplete: true, completedLevels: ['field'] });
      window.__game?.teleportToGate('forest');
    });
    const faults: string[] = [];
    let named = 0;
    for (const [width, height] of FRAMES) {
      await page.setViewportSize({ width, height });
      await page.locator('#open-map').tap();
      await expect(page.locator('#world-map')).toBeVisible();
      const look = async (at: string): Promise<void> => {
        await page.waitForTimeout(300);
        const seen = `${width}x${height} ${at}`;
        const still = width < SCROLLS_AS_A_WHOLE || height < 480;
        if (still && (await page.evaluate(cutOffInPage)))
          faults.push(`${seen}: something is cut off`);
        if (!mapShowsLabels(width, height)) return;
        named += 1;
        for (const place of await placesUnderThePanel(page, width, height))
          faults.push(`${seen}: the panel hides ${place}`);
      };
      await expect(page.locator('.map-region[aria-pressed="true"]')).toHaveAttribute(
        'data-region',
        'forest',
      );
      await look('at the gate');
      for (const place of ['meadow', 'island', 'look', 'valley']) {
        await page.locator(`[data-region="${place}"]`).tap();
        await look(place);
      }
      await page.locator('#close-map').tap();
      await expect(page.locator('#world-map')).toBeHidden();
    }
    expect(faults).toEqual([]);
    expect(named, 'windows with names on the map').toBeGreaterThan(5);
  });
