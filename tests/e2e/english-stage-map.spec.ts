// English two-modes Phase 2A + 1B-units + 2B: stage map UI grouping — the home
// groups the 49 CEC stages into 8 blocks (the 8-stage "Bảng chữ cái" block
// plus 7 CEC blocks: recog + 4 letters + review each) and the map overlay
// groups the replay list the same way. Progress is seeded through the test
// hook on the real 49-stage content (no fake content); 2B adds the same
// grouping for the 52 Look stages (8 legacy + Starter block + 6 two-unit
// blocks) on the map overlay.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

async function openWelcome(page: Page): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await expect(page.locator('#welcome')).toBeVisible();
}

async function tapOrClick(locator: ReturnType<Page['locator']>, tap: boolean): Promise<void> {
  if (tap) await locator.tap();
  else await locator.click();
}

/** Chooses English on the welcome and waits for the home. */
async function chooseEnglish(page: Page, tap: boolean): Promise<void> {
  await tapOrClick(page.locator('#play-english'), tap);
  await expect(page.locator('#english-home')).toBeVisible();
  await expect(page.locator('#welcome')).toBeHidden();
}

async function startPlaying(page: Page): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
}

async function openMapRegion(page: Page, region: string, touch: boolean): Promise<void> {
  if (touch) await page.locator('#open-map').tap();
  else await page.locator('#open-map').click();
  if (touch) await page.locator(`[data-region="${region}"]`).tap();
  else await page.locator(`[data-region="${region}"]`).click();
}

test('home groups the 49 stages into 8 blocks, first open with the next card visible', async ({
  page,
}, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await openWelcome(page);
  await chooseEnglish(page, tap);

  const blocks = page.locator('.english-home-block');
  await expect(blocks).toHaveCount(8);
  const header = page.locator('.english-home-block-header').first();
  await expect(header).toContainText('Bảng chữ cái');
  await expect(header).toContainText('0/8 chặng');
  await expect(header).toContainText('0 sao');
  await expect(header).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.english-home-card')).toHaveCount(49);
  // The next stage is visible without scrolling after load.
  await expect(page.locator('.english-home-card[data-stage="1"]')).toBeInViewport();
  // No horizontal scroll at this width: the home never overflows the viewport.
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(overflow).toBe(false);
  expect(errors).toEqual([]);
});

test('collapsing the block hides the cards; expanding shows them again', async ({
  page,
}, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await openWelcome(page);
  await chooseEnglish(page, tap);

  const header = page.locator('.english-home-block-header').first();
  const cards = page.locator('.english-home-block-cards').first();
  await expect(cards).toBeVisible();
  await tapOrClick(header, tap);
  await expect(header).toHaveAttribute('aria-expanded', 'false');
  await expect(cards).toBeHidden();
  await expect(page.locator('.english-home-card[data-stage="1"]')).toBeHidden();
  await tapOrClick(header, tap);
  await expect(header).toHaveAttribute('aria-expanded', 'true');
  await expect(cards).toBeVisible();
  await expect(page.locator('.english-home-card[data-stage="1"]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('seeded progress shows the block counts and the next stage', async ({ page }, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await openWelcome(page);
  await page.evaluate(() => window.__game?.seedStageProgress('island', [2, 1]));
  await chooseEnglish(page, tap);

  const header = page.locator('.english-home-block-header').first();
  await expect(header).toContainText('2/8 chặng');
  await expect(header).toContainText('3 sao');
  await expect(page.locator('.english-home-card[data-stage="3"]')).toBeEnabled();
  await expect(page.locator('.english-home-card[data-stage="3"]')).toHaveClass(/next/);
  for (let stage = 4; stage <= 49; stage++) {
    await expect(page.locator(`.english-home-card[data-stage="${stage}"]`)).toBeDisabled();
  }
  // Every locked stage past the legacy gate carries the 2-star hint (stages
  // 9–49 with no stars on stage 8); the legacy stages never do.
  await expect(page.locator('.english-home-card-lock')).toHaveCount(41);
  await expect(
    page.locator('.english-home-card[data-stage="9"] .english-home-card-lock'),
  ).toHaveCount(1);
  await expect(
    page.locator('.english-home-card[data-stage="8"] .english-home-card-lock'),
  ).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('map overlay groups the replay list for a finished island', async ({ page }, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await startPlaying(page);
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.seedStageProgress('island', Array(49).fill(2)));
  await openMapRegion(page, 'island', tap);

  await expect(page.locator('#map-detail .map-replay-title')).toHaveText('Chơi lại chặng…');
  const blocks = page.locator('#map-detail .map-stage-block');
  await expect(blocks).toHaveCount(8);
  await expect(page.locator('#map-detail .map-stage-block-title').first()).toHaveText(
    'Khối 1 · 8/8 chặng',
  );
  const rows = page.locator('#map-detail .map-replay-stage');
  await expect(rows).toHaveCount(49);
  await expect(rows.nth(0)).toHaveText('Chặng 1 · 2 sao');
  await expect(rows.nth(7)).toHaveText('Chặng 8 · 2 sao');
  for (let i = 0; i < 49; i++) {
    const box = await rows.nth(i).boundingBox();
    expect(box?.height, `replay row ${i + 1} is tappable`).toBeGreaterThanOrEqual(44);
  }
  // The list scrolls: its content (49 rows + block titles) is taller than the
  // capped box (max-height min(46vh, 400px)), so the cap bites. The absolute
  // 400px bound holds on every viewport; the vh part is not asserted in px —
  // in headless mode CSS vh resolves against a taller window than
  // window.innerHeight, so a vh-based pixel expectation is fragile here.
  const scrolls = await page.evaluate(() => {
    const el = document.querySelector('#map-detail .map-replay-list');
    return el ? el.scrollHeight > el.clientHeight : false;
  });
  expect(scrolls).toBe(true);
  const listBox = await page.locator('#map-detail .map-replay-list').boundingBox();
  expect(listBox?.height).toBeLessThanOrEqual(401);

  // Replaying stage 3 opens that stage (not stage 1): the panel names it.
  await tapOrClick(rows.nth(2), tap);
  await expect(page.locator('#world-map')).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(true);
  await expect(page.locator('.island-panel')).toContainText('Chặng 3/49');
  expect(errors).toEqual([]);
});

test('map overlay shows the enter button and the grouped list for an unfinished island', async ({
  page,
}, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await startPlaying(page);
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.seedStageProgress('island', [2, 1]));
  await openMapRegion(page, 'island', tap);

  await expect(page.locator('#map-detail .map-enter')).toHaveText('Vào chơi');
  const rows = page.locator('#map-detail .map-replay-stage');
  await expect(rows).toHaveCount(49);
  for (let stage = 1; stage <= 3; stage++) {
    await expect(
      page.locator(`#map-detail .map-replay-stage[data-replay-stage="${stage}"]`),
    ).toBeEnabled();
  }
  for (let stage = 4; stage <= 49; stage++) {
    await expect(
      page.locator(`#map-detail .map-replay-stage[data-replay-stage="${stage}"]`),
    ).toBeDisabled();
  }
  // Every locked stage past the legacy gate shows the 2-star hint (stages
  // 9–49 with no stars on stage 8); the legacy stages never do.
  await expect(page.locator('#map-detail .map-replay-stage small')).toHaveCount(41);
  expect(errors).toEqual([]);
});

test('map overlay groups the replay list for a finished Look island (2B: 52 stages)', async ({
  page,
}, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await startPlaying(page);
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.seedStageProgress('look', Array(52).fill(2)));
  await openMapRegion(page, 'look', tap);

  await expect(page.locator('#map-detail .map-replay-title')).toHaveText('Chơi lại chặng…');
  const blocks = page.locator('#map-detail .map-stage-block');
  await expect(blocks).toHaveCount(8);
  await expect(page.locator('#map-detail .map-stage-block-title').first()).toHaveText(
    'Khối 1 · 8/8 chặng',
  );
  await expect(page.locator('#map-detail .map-stage-block-title').nth(1)).toHaveText(
    'Khối 2 · 2/2 chặng',
  );
  const rows = page.locator('#map-detail .map-replay-stage');
  await expect(rows).toHaveCount(52);
  await expect(rows.nth(0)).toHaveText('Chặng 1 · 2 sao');
  await expect(rows.nth(8)).toHaveText('Chặng 9 · 2 sao');
  await expect(rows.nth(51)).toHaveText('Chặng 52 · 2 sao');
  for (let i = 0; i < 52; i++) {
    const box = await rows.nth(i).boundingBox();
    expect(box?.height, `replay row ${i + 1} is tappable`).toBeGreaterThanOrEqual(44);
  }
  const scrolls = await page.evaluate(() => {
    const el = document.querySelector('#map-detail .map-replay-list');
    return el ? el.scrollHeight > el.clientHeight : false;
  });
  expect(scrolls).toBe(true);

  // Replaying stage 13 opens that stage (not stage 1): the Look panel names it.
  await tapOrClick(rows.nth(12), tap);
  await expect(page.locator('#world-map')).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(true);
  await expect(page.locator('.look-panel')).toContainText('Chặng 13/52 · U1 Luyện từ');
  expect(errors).toEqual([]);
});
