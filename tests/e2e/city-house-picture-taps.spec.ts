// On the glass a house is its door, its walls, its roof and its number, and a child taps any of
// them or drags the parcel there. A parcel that only slips must not answer. Real touch events on
// the running level; the unit tests of the street go through every part on every screen.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(
    !['mobile-pixel', 'tablet-portrait'].includes(info.project.name),
    'one phone and one tablet: touch, a street above the panel and one beside it',
  );
});

type Point = { x: number; y: number };
/** How far up the picture of a house, from the ground before its door to its number. */
const DOOR = 0.25;
const ROOF = 0.7;
const NUMBER = 1;

const between = (from: Point, to: Point, part: number): Point => ({
  x: from.x + (to.x - from.x) * part,
  y: from.y + (to.y - from.y) * part,
});

/** Finger down on `from`, in a few steps to `to`, up. */
async function finger(page: Page, from: Point, to = from): Promise<void> {
  // A card, a button or VLM's line over the street would take the touch.
  const under = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.tagName, from);
  expect(under, `what lies on top at ${from.x}, ${from.y}`).toBe('CANVAS');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ ...from, id: 1 }],
  });
  for (const part of to === from ? [] : [0.25, 0.5, 0.75, 1]) {
    const touchPoints = [{ ...between(from, to, part), id: 1 }];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}

const at = async (page: Page, id: string): Promise<Point> => {
  const point = await page.evaluate((target) => window.__city?.point(target), id);
  if (!point) throw new Error(`no screen point for ${id}`);
  return point;
};

const middleOfBoard = async (page: Page, id: string): Promise<Point> => {
  const box = await page.locator(`.city-chip[data-id="${id}"]`).boundingBox();
  if (!box) throw new Error(`no board of ${id}`);
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

const onHouse = async (page: Page, house: number, part: number): Promise<Point> =>
  between(await at(page, `house:${house}`), await middleOfBoard(page, `house:${house}`), part);

test('the picture of a house takes the parcel, and a slip of the parcel answers nothing', async ({
  page,
}) => {
  await startPlaying(page);
  await page.evaluate(() =>
    window.__game?.seedProgress({ bridgeComplete: true, completedLevels: ['field', 'forest'] }),
  );
  expect(await page.evaluate(() => window.__game?.enterLevel('city'))).toBe('entered');
  // Targets can be hit once the level has drawn a few frames.
  await expect(page.locator('.level-layer')).toHaveAttribute('data-draw-calls', /\d+/);
  const round = await page.evaluate(() => window.__city?.state());
  if (round?.kind !== 'deliver') throw new Error('the first round delivers a parcel');
  const right = round.houses.indexOf(round.product);
  const [first, second] = [0, 1, 2, 3].filter((house) => house !== right) as [number, number];
  const wrong = page.locator('.city-choices .answer.incorrect');
  const solved = () => page.evaluate(() => window.__city?.state().roundComplete);

  // The finger slips 28 px towards a house and lands in its reach: the parcel is only chosen.
  const parcel = await at(page, 'parcel:0');
  const door = await at(page, 'house:1');
  const way = Math.hypot(door.x - parcel.x, door.y - parcel.y);
  await finger(page, parcel, between(parcel, door, 28 / way));
  await expect(wrong).toHaveCount(0);
  expect(await solved()).toBe(false);

  // So one tap is enough to give it to a house, on its door as well as on the ground before it.
  await finger(page, await onHouse(page, first, DOOR));
  await expect(wrong).toHaveCount(1);

  // The parcel came back from the wrong house, and is dragged to the roof of the next one.
  await finger(page, await at(page, 'parcel:0'), await onHouse(page, second, ROOF));
  await expect(wrong).toHaveCount(2);

  // A house that was wrong already takes nothing any more, wherever it is tapped.
  await finger(page, await at(page, 'parcel:0'));
  await finger(page, await onHouse(page, first, ROOF));
  await expect(wrong).toHaveCount(2);
  expect(await solved()).toBe(false);

  // The sum that hangs over the parcel is the parcel too, and the number is the house.
  await finger(page, await middleOfBoard(page, 'parcel:0'));
  await finger(page, await onHouse(page, right, NUMBER));
  await expect(page.locator('.city-panel .feedback')).toContainText('Đúng rồi!');
});
