// LOOK workbook (Phase 1): no workbook unit is marked ready yet, so by default the gate is
// not built and the map lists LOOK only. With every stage forced ready (test builds only,
// `globalThis.__LOOK_WB_READY__`) its gate stands on the Look islet next to the LOOK gate, its
// stages open from LOOK progress (2 stars on the LOOK stage that closes the unit), the map
// shows its own list behind a switch, and a grade-1 child cannot enter it.
// Uses the test-build hooks `window.__game`, `window.__lookWb` and `window.__game.island`.
import { type Locator, type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';
import { GRADE1_NAME, openAs, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const LOOK_AT_2_STARS = (stages: number) => Array.from({ length: stages }, () => 2);

/** Forces every workbook stage ready before the game boots (honoured in test builds only). */
async function forceWorkbookReady(page: Page): Promise<void> {
  await page.addInitScript(() => {
    (globalThis as { __LOOK_WB_READY__?: unknown }).__LOOK_WB_READY__ = true;
  });
}

async function startPlaying(page: Page, press: (t: Locator) => Promise<void>): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
}

async function openWorkbookOnMap(page: Page, press: (t: Locator) => Promise<void>) {
  await press(page.locator('#open-map'));
  await press(page.locator('[data-region="look"]'));
  const lookSwitch = page.locator('[data-map-level="look"]');
  await expect(lookSwitch).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#map-detail .map-replay-stage')).toHaveCount(52);
  const wbSwitch = page.locator('[data-map-level="look-wb"]');
  expect((await wbSwitch.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  await press(wbSwitch);
  await expect(page.locator('[data-map-level="look-wb"]')).toHaveAttribute('aria-pressed', 'true');
}

test('LOOK stage 13 at 2★ opens workbook stage 2 while stage 3 stays locked', async ({
  page,
}, info) => {
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await forceWorkbookReady(page);
  await startPlaying(page, press);
  await page.evaluate(
    (stars) => window.__game?.seedStageProgress('look', stars),
    LOOK_AT_2_STARS(13),
  );
  await expect(page.locator('#gate-look-wb-label small')).toHaveText('Cổng đã mở · Chặng 1/21');

  await openWorkbookOnMap(page, press);
  const rows = page.locator('#map-detail .map-replay-stage');
  await expect(rows).toHaveCount(21);
  await expect(page.locator('#map-detail .map-stage-block')).toHaveCount(8);
  const row = (stage: number) =>
    page.locator(`#map-detail .map-replay-stage[data-replay-stage="${stage}"]`);
  await expect(row(1)).toBeEnabled();
  await expect(row(2)).toBeEnabled();
  await expect(row(3)).toBeDisabled();
  await expect(row(3).locator('small')).toHaveText('Qua chặng 16 của LOOK để mở');
  await expect(row(2).locator('small')).toHaveCount(0);
  for (let stage = 4; stage <= 21; stage++) await expect(row(stage)).toBeDisabled();

  // Stage 2 plays its own lesson script: 8 rounds, opening on the U1 words.
  await press(row(2));
  await expect(page.locator('#world-map')).toBeHidden();
  await expect(page.locator('.look-panel')).toContainText('Vở bài tập · Chặng 2/21 · U1');
  await expect
    .poll(() => page.evaluate(() => window.__game?.island?.state()?.skillId))
    .toBe('en-look-u1-words');
  expect(await page.evaluate(() => window.__game?.island?.state()?.kind)).toBe('match-pairs');
  expect(await page.evaluate(() => window.__lookWb?.state().total)).toBe(8);
  expect(errors).toEqual([]);
});

test('workbook stage 1 plays its script from the LOOK Starter words', async ({ page }, info) => {
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await forceWorkbookReady(page);
  await startPlaying(page, press);
  await page.evaluate(
    (stars) => window.__game?.seedStageProgress('look', stars),
    LOOK_AT_2_STARS(10),
  );
  expect(await page.evaluate(() => window.__game?.enterLevel('look-wb'))).toBe('entered');
  await expect(page.locator('.look-panel')).toContainText('Vở bài tập · Chặng 1/21 · Starter');
  await expect
    .poll(() => page.evaluate(() => window.__game?.island?.state()?.skillId))
    .toBe('en-look-starter-numbers');
  expect(await page.evaluate(() => window.__game?.island?.state()?.kind)).toBe(
    'listen-pick-picture',
  );
  expect(await page.evaluate(() => window.__lookWb?.state().total)).toBe(8);
  expect(errors).toEqual([]);
});

test('the workbook gate stands apart from the LOOK gate and asks for LOOK progress first', async ({
  page,
}, info) => {
  const press = presser(info);
  await forceWorkbookReady(page);
  await startPlaying(page, press);
  await expect(page.locator('#gate-look-wb-label small')).toHaveText(
    'Cổng đã mở · Qua chặng 10 của LOOK để mở',
  );
  await page.evaluate(() => window.__game?.teleportToGate('look'));
  await expect(page.locator('#interact')).toContainText('Vào Cổng Đảo Look');
  await page.evaluate(() => window.__game?.teleportToGate('look-wb'));
  const button = page.locator('#interact');
  await expect(button).toContainText('Vào Cổng Vở bài tập LOOK');
  await expect(page.locator('#area-name')).toHaveText('Đảo Look');
  if (info.project.use.hasTouch) await button.tap();
  else await page.keyboard.press('e');
  await expect(page.locator('#toast')).toHaveText('Qua chặng 10 của LOOK để mở');
  expect(await page.evaluate(() => window.__game?.levelRunning())).toBe(false);
});

test('grade 1 cannot enter the workbook (blocked toast)', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await forceWorkbookReady(page);
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  expect(await page.evaluate(() => window.__game?.enterLevel('look-wb'))).toBe('failed');
  expect(await page.evaluate(() => window.__game?.levelRunning())).toBe(false);
  await expect(page.locator('#toast')).toContainText('tiếng Anh');
  expect(errors).toEqual([]);
});

test('with no ready workbook unit there is no workbook gate, map entry or way in', async ({
  page,
}, info) => {
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await startPlaying(page, press);
  await page.evaluate(
    (stars) => window.__game?.seedStageProgress('look', stars),
    LOOK_AT_2_STARS(52),
  );
  await expect(page.locator('#gate-look-label')).toHaveCount(1);
  await expect(page.locator('#gate-look-wb-label')).toHaveCount(0);
  await press(page.locator('#open-map'));
  await press(page.locator('[data-region="look"]'));
  await expect(page.locator('#map-detail .map-replay-stage')).toHaveCount(52);
  await expect(page.locator('[data-map-level]')).toHaveCount(0);
  await press(page.locator('#close-map'));
  expect(await page.evaluate(() => window.__game?.enterLevel('look-wb'))).toBe('failed');
  expect(await page.evaluate(() => window.__game?.levelRunning())).toBe(false);
  expect(errors).toEqual([]);
});
