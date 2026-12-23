// A child's finger often slips on the glass before it lifts. In the 3D levels such a tap must
// still do what the child meant: take the parcel, give it to the house, light the floor, plant
// the row of the stake. Real touch events, because Playwright's own tap cannot slip.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(
    info.project.name !== 'mobile-pixel',
    'a slip is a distance on the glass, the same on every touch screen',
  );
});

const SLIP_PX = 20;

type Point = { x: number; y: number };

/** Finger down on `at`, a slip of SLIP_PX to the right or down, finger up. */
async function slippedTap(page: Page, at: Point, way: 'right' | 'down'): Promise<void> {
  const cdp = await page.context().newCDPSession(page);
  const steps = 4;
  for (let i = 0; i <= steps; i++) {
    const slip = (SLIP_PX * i) / steps;
    const x = at.x + (way === 'right' ? slip : 0);
    const y = at.y + (way === 'down' ? slip : 0);
    await cdp.send('Input.dispatchTouchEvent', {
      type: i === 0 ? 'touchStart' : 'touchMove',
      touchPoints: [{ x, y, id: 1 }],
    });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}

/** Plays the first stage of `level`, by a child who has just completed the levels before it. */
async function enterLevel(page: Page, level: string, completedLevels: string[]): Promise<void> {
  await startPlaying(page);
  await page.evaluate(
    (levels) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: levels }),
    completedLevels,
  );
  expect(await page.evaluate((id) => window.__game?.enterLevel(id), level)).toBe('entered');
  // Targets can be hit once the level has drawn a few frames.
  await expect(page.locator('.level-layer')).toHaveAttribute('data-draw-calls', /\d+/);
}

test('in the city a slipped tap still counts on a house, a parcel and a floor', async ({
  page,
}) => {
  await enterLevel(page, 'city', ['field', 'forest']);
  const at = async (id: string): Promise<Point> => {
    const point = await page.evaluate((target) => window.__city?.point(target), id);
    if (!point) throw new Error(`no screen point for ${id}`);
    return point;
  };
  const cleanTap = async (id: string) => {
    const { x, y } = await at(id);
    await page.touchscreen.tap(x, y);
  };
  const round = await page.evaluate(() => window.__city?.state());
  if (round?.kind !== 'deliver') throw new Error('the first round delivers a parcel');
  const right = round.houses.indexOf(round.product);
  const wrong = right === 0 ? 1 : 0;

  // The finger slips on a house: the house still gets the parcel (a wrong one, so it comes back).
  await cleanTap('parcel:0');
  await slippedTap(page, await at(`house:${wrong}`), 'right');
  await expect(page.locator('.city-choices .answer.incorrect')).toHaveCount(1);

  // The finger slips on the parcel: it is still the chosen one when the right house is tapped.
  await slippedTap(page, await at('parcel:0'), 'down');
  await cleanTap(`house:${right}`);
  await expect(page.locator('.city-panel .feedback')).toContainText('Đúng rồi!');

  // The finger slips on a dark floor of the next round's building: its lights still go on.
  await page.locator('.city-next').tap();
  const building = page.locator('.city-panel[data-round="1"]');
  await expect(building).toHaveAttribute('data-lit', '0');
  await slippedTap(page, await at('floor:0'), 'right');
  await expect(building).toHaveAttribute('data-lit', '1');
});

test('in the field a slipped tap on a stake still plants its whole row', async ({ page }) => {
  await enterLevel(page, 'field', []);
  const openRows = () => page.evaluate(() => window.__field?.openRows());
  await expect.poll(openRows).toContain('row:0');
  const stake = await page.evaluate(() => window.__field?.point('row:0'));
  if (!stake) throw new Error('no screen point for the first stake');
  // To the right lie the cells of the row: the slip must not end up planting only one of them.
  await slippedTap(page, stake, 'right');
  await expect.poll(openRows).not.toContain('row:0');
});
