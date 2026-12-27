// A stage leaves its own last picture on the canvas. The page that lists the stages stood before
// it, and once the tablet was turned before a bare colour. Now the village comes back there, as
// one still picture: a page to choose from needs no moving scene behind it.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { GRADE1_NAME, GRADE3_NAME, openAs, type Press, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'one touch project is enough');
});

/** A picture of the village can take a second where the renderer has no graphics card. */
const DRAWN = { timeout: 60_000 };

/** The last picture on the canvas: its number, and how many draw calls it took. */
const lastPicture = (page: Page) =>
  page.evaluate(() => {
    const { frame = 0, calls = 0 } = window.__parity?.renderer.info.render ?? {};
    return { frame, calls };
  });

/** Notes for every picture of the village how far off the camera stood and which way it looked. */
const noteViews = (page: Page) =>
  page.evaluate(() => {
    const world = window.__parity;
    if (!world) throw new Error('no village');
    world.scene.onAfterRender = () => {
      const { x, y, z } = world.camera.position;
      world.scene.userData.view = { far: Math.hypot(x - 8, y, z), heading: world.heading };
    };
  });

const lastView = (page: Page) =>
  page.evaluate(() => window.__parity?.scene.userData.view as { far: number; heading: number });

/** Nothing is drawn any more, for longer than a slow picture takes. */
async function expectStill(page: Page): Promise<void> {
  await expect
    .poll(async () => {
      const { frame } = await lastPicture(page);
      await page.waitForTimeout(1_500);
      return (await lastPicture(page)).frame - frame;
    }, DRAWN)
    .toBe(0);
}

async function playAndLeave(page: Page, press: Press): Promise<void> {
  await press(page.locator('.english-home-card[data-stage="1"]'));
  await expect(page.locator('.island-panel')).toBeVisible();
  await press(page.locator('.level-leave'));
  await expect(page.locator('#english-home')).toBeVisible();
}

test('after a stage the village stands still behind the stages, however the tablet is held', async ({
  page,
}, info) => {
  const press = presser(info);
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  await expect.poll(async () => (await lastPicture(page)).calls, DRAWN).toBeGreaterThan(0);
  const village = (await lastPicture(page)).calls;
  await noteViews(page);

  await press(page.locator('.english-home-card[data-stage="1"]'));
  await expect(page.locator('.island-panel')).toBeVisible();
  // The two scenes are far enough apart to tell one's picture from the other's.
  await expect.poll(async () => (await lastPicture(page)).calls, DRAWN).toBeLessThan(village / 2);
  await press(page.locator('.level-leave'));
  await expect(page.locator('#english-home')).toBeVisible();
  await expect
    .poll(async () => (await lastPicture(page)).calls, DRAWN)
    .toBeGreaterThan(village / 2);
  await expectStill(page);

  // The village upright is seen from further away: one picture has to be enough for that.
  expect((await lastView(page)).far).toBeCloseTo(120, 0);
  const { frame } = await lastPicture(page);
  await page.setViewportSize({ width: 834, height: 1194 });
  await expect.poll(async () => (await lastPicture(page)).frame, DRAWN).toBeGreaterThan(frame);
  await expectStill(page);
  expect((await lastPicture(page)).calls).toBeGreaterThan(village / 2);
  expect((await lastView(page)).far).toBeCloseTo(175, 0);

  await playAndLeave(page, press);
  await expect
    .poll(async () => (await lastPicture(page)).calls, DRAWN)
    .toBeGreaterThan(village / 2);
  await expectStill(page);

  // A tablet may drop the picture while another app is in front: coming back draws a new one,
  // and the village has not turned meanwhile.
  const away = { ...(await lastPicture(page)), ...(await lastView(page)) };
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect.poll(async () => (await lastPicture(page)).frame, DRAWN).toBeGreaterThan(away.frame);
  expect((await lastView(page)).heading).toBe(away.heading);
  await expectStill(page);
});

test('on the way back to the menu the village moves again', async ({ page }, info) => {
  const press = presser(info);
  await openAs(page, GRADE3_NAME);
  await press(page.locator('#play-english'));
  await playAndLeave(page, press);
  await press(page.locator('#english-home-menu'));
  await expect(page.locator('#welcome')).toBeVisible();
  await noteViews(page);
  const { frame } = await lastPicture(page);
  await expect.poll(async () => (await lastPicture(page)).frame, DRAWN).toBeGreaterThan(frame);
  const { heading } = await lastView(page);
  await expect.poll(async () => (await lastPicture(page)).frame, DRAWN).toBeGreaterThan(frame + 3);
  expect((await lastView(page)).heading).toBeGreaterThan(heading);
});

/** Taps "Tiếng Anh" and then "Chơi" while the page of the stages is on its way; returns its arrival. */
async function playBeforeTheStagesCome(page: Page, press: Press): Promise<() => void> {
  let arrive = (): void => {};
  const onItsWay = new Promise<void>((resolve) => {
    arrive = resolve;
  });
  await page.route('**/assets/english-home-*.js', async (route) => {
    await onItsWay;
    await route.continue();
  });
  await openAs(page, GRADE3_NAME);
  await press(page.locator('#play-english'));
  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);
  return arrive;
}

test('the page of the stages stops a walk that began while it was on its way', async ({
  page,
}, info) => {
  const arrive = await playBeforeTheStagesCome(page, presser(info));
  arrive();
  await expect(page.locator('#english-home')).toBeVisible();
  expect(await page.evaluate(() => window.__parity?.active)).toBe(false);
});

test('it waits for the end of a level that began meanwhile', async ({ page }, info) => {
  const press = presser(info);
  const arrive = await playBeforeTheStagesCome(page, press);
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  expect(await page.evaluate(() => window.__game?.enterLevel('field'))).toBe('entered');
  arrive();
  // The page remembers the choice in the same step in which it would show itself.
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('math3d.settings')))
    .toContain('"playMode":"english"');
  await expect(page.locator('#english-home')).toBeHidden();
  await press(page.locator('.level-leave'));
  await expect(page.locator('#english-home')).toBeVisible();
  expect(await page.evaluate(() => window.__parity?.active)).toBe(false);
});
