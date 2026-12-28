// Bundles of ten sticks and loose sticks, counted by touching: the numbers follow the
// order of tapping, so the last loose stick tapped first shows 1 and never the total;
// where the loose sticks are counted apart, they count from one beside the bundle's ten.
// The recount button clears every number. Loose sticks stand five to a row on grounds a
// finger can hit, on an iPad and on a phone.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

async function openMath1(page: Page, width = 1194, height = 834): Promise<void> {
  await page.addInitScript(() => Object.assign(globalThis, { __MATH1_READY__: true }));
  await page.setViewportSize({ width, height });
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  expect(await page.evaluate(() => window.__game?.enterHomeLevel('math1', 1))).toBe('entered');
  await expect(page.locator('.math1-panel .kit-step')).toBeVisible();
}

async function show(page: Page, scene: Record<string, unknown>) {
  const item = {
    skillId: 'g1-to-twenty',
    tier: 1,
    story: { key: 'Có mấy que tính?' },
    steps: [{ kind: 'number', prompt: { key: '' }, answer: 16 }],
    work: [],
    scene,
    hints: [[{ key: 'Nhìn vào hình nhé.' }, { key: 'Chạm từng que một nhé.' }]],
  };
  await page.evaluate(
    (question) =>
      (window as unknown as { __math1: { show(q: unknown): void } }).__math1.show(question),
    item,
  );
  const picture = page.locator('.math1-panel svg.dialog-scene');
  await expect(picture).toBeVisible();
  return picture;
}

const bundles = (page: Page) => page.locator('.math1-panel .g1-bundle');
const loose = (page: Page) => page.locator('.math1-panel .g1-loose-stick');
const numbers = (page: Page) => page.locator('.math1-panel .g1-bundle__number').allTextContents();

test('the last loose stick tapped first shows 1, and tapping all shows the total', async ({
  page,
}) => {
  await openMath1(page);
  await show(page, { kind: 'g1-bundles', tens: 1, ones: 6 });
  await expect(bundles(page)).toHaveCount(1);
  await expect(loose(page)).toHaveCount(6);
  // A bundle holds ten sticks of its own.
  await expect(page.locator('.math1-panel .g1-bundle .g1-stick')).toHaveCount(10);
  const recount = page.locator('.math1-panel .g1-recount');
  await expect(recount).toBeHidden();

  await loose(page).nth(5).tap();
  expect((await numbers(page)).filter(Boolean)).toEqual(['1']);
  await expect(recount).toBeVisible();
  await expect(recount).toContainText('Đếm lại');
  await recount.tap();
  expect((await numbers(page)).filter(Boolean)).toEqual([]);
  await expect(recount).toBeHidden();

  await bundles(page).nth(0).tap();
  for (let i = 0; i < 6; i++) await loose(page).nth(i).tap();
  expect(await numbers(page)).toEqual(['10', '11', '12', '13', '14', '15', '16']);
  // A thing already counted keeps its number.
  await loose(page).nth(5).tap();
  expect(await numbers(page)).toEqual(['10', '11', '12', '13', '14', '15', '16']);
});

test('loose sticks counted apart count from one beside the bundle', async ({ page }) => {
  await openMath1(page);
  await show(page, { kind: 'g1-bundles', tens: 1, ones: 7, looseApart: true });
  await loose(page).nth(6).tap();
  await bundles(page).nth(0).tap();
  for (let i = 0; i < 6; i++) await loose(page).nth(i).tap();
  expect(await numbers(page)).toEqual(['10', '2', '3', '4', '5', '6', '7', '1']);
  await page.locator('.math1-panel .g1-recount').tap();
  expect((await numbers(page)).filter(Boolean)).toEqual([]);
});

test('every bundle holds ten sticks, and the grounds fit a finger', async ({ page }) => {
  // Window, then the least ground a bundle or a loose stick may have there: 56 px on
  // an iPad, and on a phone the floor the picture room leaves a full picture of 99.
  const frames = [
    [1194, 834, 56],
    [1024, 694, 56],
    [667, 375, 38],
    [375, 667, 38],
  ] as const;
  await openMath1(page);
  for (const [width, height, least] of frames) {
    await page.setViewportSize({ width, height });
    for (const scene of [
      { kind: 'g1-bundles', tens: 9, ones: 9, looseApart: true },
      { kind: 'g1-bundles', tens: 1, ones: 9 },
    ]) {
      await show(page, scene);
      await expect(page.locator('.math1-panel .g1-bundle .g1-stick')).toHaveCount(scene.tens * 10);
      const grounds = await page.evaluate(() => {
        const measure = (selector: string) =>
          [...document.querySelectorAll(selector)].map((ground) => {
            const box = ground.getBoundingClientRect();
            return { width: box.width, height: box.height };
          });
        return {
          bundles: measure('.math1-panel .g1-bundle .g1-bundle__ground'),
          loose: measure('.math1-panel .g1-loose-stick .g1-bundle__ground'),
        };
      });
      expect(grounds.bundles, `${width}x${height} bundles`).toHaveLength(scene.tens);
      expect(grounds.loose, `${width}x${height} loose`).toHaveLength(scene.ones);
      // A loose stick's ground is 116 wide and 112 tall, a bundle's 112 wide: the
      // width floor is the loose stick's, the height floor is 112/116 of it for both.
      for (const [kind, list, widthFloor] of [
        ['loose', grounds.loose, least],
        ['bundle', grounds.bundles, (least * 112) / 116],
      ] as const)
        for (const ground of list) {
          expect(ground.width, `${width}x${height} ${kind} width`).toBeGreaterThanOrEqual(
            widthFloor - 0.5,
          );
          expect(ground.height, `${width}x${height} ${kind} height`).toBeGreaterThanOrEqual(
            (least * 112) / 116 - 0.5,
          );
        }
      const scroll = await page
        .locator('.math1-panel')
        .evaluate((el) => el.scrollHeight - el.clientHeight);
      expect(scroll, `${width}x${height} scroll`).toBeLessThanOrEqual(1);
    }
  }
});
