// Two numbers in bundles and loose sticks, counted by touching for real: a
// bundle adds ten and a loose stick one, in the order of tapping, whether the
// second group joins the first or is the faded part taken away. What is gone
// cannot be counted, and "Đếm lại" clears every number so the next touch
// counts from the start again.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

async function openMath1(page: Page): Promise<void> {
  await page.addInitScript(() => Object.assign(globalThis, { __MATH1_READY__: true }));
  await page.setViewportSize({ width: 1194, height: 834 });
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  expect(await page.evaluate(() => window.__game?.enterHomeLevel('math1', 1))).toBe('entered');
  await expect(page.locator('.math1-panel .kit-step')).toBeVisible();
}

async function show(page: Page, item: Record<string, unknown>): Promise<void> {
  await page.evaluate(
    (question) =>
      (window as unknown as { __math1: { show(q: unknown): void } }).__math1.show(question),
    item,
  );
  await expect(page.locator('.math1-panel svg.dialog-scene')).toBeVisible();
}

const bundlesOf = (page: Page, group: 'first' | 'second') =>
  page.locator(`.math1-panel .g1-bundle[data-group="${group}"]`);
const looseOf = (page: Page, group: 'first' | 'second') =>
  page.locator(`.math1-panel .g1-loose-stick[data-group="${group}"]`);
const shownNumbers = async (page: Page): Promise<string[]> =>
  (await page.locator('.math1-panel .g1-bundle__number').allTextContents()).filter(Boolean);
const recount = (page: Page) => page.locator('.math1-panel .g1-recount');

/** A finger tap where a thing stands. The faded part lets the tap through to
 * the picture behind it, so it is tapped by place, not by element. */
async function tapWhereItStands(page: Page, thing: ReturnType<typeof bundlesOf>): Promise<void> {
  const box = await thing.boundingBox();
  if (!box) throw new Error('the thing is not on the glass');
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
}

test('joining groups count by touch: a bundle ten, a stick one, in tapping order', async ({
  page,
}) => {
  await openMath1(page);
  // 23 joining 14: two bundles and three sticks, then one bundle and four.
  await show(page, {
    skillId: 'g1-two-digit-one-digit',
    tier: 1,
    story: { key: 'add100', params: { a: 23, b: 14 } },
    steps: [{ kind: 'number', prompt: { key: '' }, answer: 37 }],
    work: [],
    scene: { kind: 'g1-bundles', tens: 2, ones: 3, second: { tens: 1, ones: 4, way: 'join' } },
    hints: [[{ key: 'lookOnesStayAdd' }, { key: 'planAddOnes', params: { n: 23, m: 14 } }]],
    numbers: '23+14',
  });
  await expect(bundlesOf(page, 'first')).toHaveCount(2);
  await expect(bundlesOf(page, 'second')).toHaveCount(1);
  await expect(looseOf(page, 'first')).toHaveCount(3);
  await expect(looseOf(page, 'second')).toHaveCount(4);
  await expect(recount(page)).toBeHidden();

  // A loose stick of the second group first: one, never ten and never the total.
  await looseOf(page, 'second').nth(3).tap();
  expect(await shownNumbers(page)).toEqual(['1']);
  await expect(recount(page)).toBeVisible();
  // Then a bundle of the first group adds ten, a stick of the first adds one,
  // and the second group's bundle adds ten more, in that order.
  await bundlesOf(page, 'first').nth(0).tap();
  expect(await shownNumbers(page)).toEqual(['11', '1']);
  await looseOf(page, 'first').nth(0).tap();
  expect(await shownNumbers(page)).toEqual(['11', '12', '1']);
  await bundlesOf(page, 'second').nth(0).tap();
  expect(await shownNumbers(page)).toEqual(['11', '22', '12', '1']);
  // A thing already counted keeps its number.
  await bundlesOf(page, 'second').nth(0).tap();
  expect(await shownNumbers(page)).toEqual(['11', '22', '12', '1']);

  // "Đếm lại" clears every number, and the next touch counts from the start.
  await recount(page).tap();
  expect(await shownNumbers(page)).toEqual([]);
  await expect(recount(page)).toBeHidden();
  await looseOf(page, 'second').nth(3).tap();
  expect(await shownNumbers(page)).toEqual(['1']);
  await bundlesOf(page, 'second').nth(0).tap();
  expect(await shownNumbers(page)).toEqual(['11', '1']);
});

test('the faded part taken away cannot be counted, and recount starts again', async ({ page }) => {
  await openMath1(page);
  // 45 take away 32: one bundle and three sticks stay, three bundles and two
  // sticks are faded as the part gone.
  await show(page, {
    skillId: 'g1-two-digit-one-digit',
    tier: 1,
    story: { key: 'subtract100', params: { a: 45, b: 32 } },
    steps: [{ kind: 'number', prompt: { key: '' }, answer: 13 }],
    work: [],
    scene: { kind: 'g1-bundles', tens: 4, ones: 5, second: { tens: 3, ones: 2, way: 'gone' } },
    hints: [
      [{ key: 'lookOnesStaySubtract' }, { key: 'planSubtractOnes', params: { n: 45, m: 32 } }],
    ],
    numbers: '45−32',
  });
  await expect(bundlesOf(page, 'second')).toHaveCount(3);
  await expect(looseOf(page, 'second')).toHaveCount(2);
  await expect(page.locator('.math1-panel .g1-gone')).toHaveCount(5);

  // Touching a faded bundle and a faded stick counts nothing.
  await tapWhereItStands(page, bundlesOf(page, 'second').nth(0));
  await tapWhereItStands(page, looseOf(page, 'second').nth(0));
  expect(await shownNumbers(page)).toEqual([]);
  await expect(recount(page)).toBeHidden();

  // What stays counts: the bundle ten, then a stick one more.
  await bundlesOf(page, 'first').nth(0).tap();
  expect(await shownNumbers(page)).toEqual(['10']);
  await looseOf(page, 'first').nth(0).tap();
  expect(await shownNumbers(page)).toEqual(['10', '11']);
  // The faded part still counts nothing beside a count already standing.
  await tapWhereItStands(page, bundlesOf(page, 'second').nth(1));
  await tapWhereItStands(page, looseOf(page, 'second').nth(1));
  expect(await shownNumbers(page)).toEqual(['10', '11']);

  // "Đếm lại" clears every number, and the next touch counts from the start,
  // not on from the count before it.
  await recount(page).tap();
  expect(await shownNumbers(page)).toEqual([]);
  await expect(recount(page)).toBeHidden();
  await looseOf(page, 'first').nth(0).tap();
  expect(await shownNumbers(page)).toEqual(['1']);
  await bundlesOf(page, 'first').nth(0).tap();
  expect(await shownNumbers(page)).toEqual(['11', '1']);
});
