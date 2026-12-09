// City level on a phone and a tablet: every floating chip (house numbers, floor totals,
// parcel labels) stays clear of VLM's line and the answer panel on every round, and the
// hint button is a 44 px touch target. Asserts boxes in CSS px.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

type Box = { x: number; y: number; width: number; height: number };
const overlaps = (a: Box, b: Box) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

async function enterCity(page: Page): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').tap();
  await page.evaluate(() =>
    window.__game?.seedProgress({ bridgeComplete: true, completedLevels: ['field', 'forest'] }),
  );
  await page.evaluate(() => window.__game?.teleportToGate('city'));
  await page.locator('#interact').tap();
  await expect(page.locator('.city-panel')).toBeVisible();
  await expect(page.locator('.city-chip').first()).toBeVisible();
  // Two frames for the camera to take the measured HUD.
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 200))));
}

/** Every floating chip is on screen and clear of VLM's line and the panel. */
async function expectChipsClear(page: Page, minChips = 0): Promise<void> {
  const viewport = page.viewportSize();
  const guide = await page.locator('.city-guide').boundingBox();
  const panel = await page.locator('.city-panel').boundingBox();
  if (!viewport || !guide || !panel) throw new Error('HUD boxes missing');
  const chips = await page.locator('.city-chip').all();
  // A windows round starts with no chips: the floor totals only appear once a hint
  // is taken, so zero chips is clear, not a failure.
  expect(chips.length).toBeGreaterThanOrEqual(minChips);
  for (const chip of chips) {
    const box = await chip.boundingBox();
    if (!box) throw new Error('chip missing');
    expect(overlaps(box, guide)).toBe(false);
    expect(overlaps(box, panel)).toBe(false);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
  }
}

/** The hint button is a 44 px touch target. */
async function expectHintTarget(page: Page): Promise<void> {
  const box = await page.locator('.city-hint-button').boundingBox();
  if (!box) throw new Error('hint button missing');
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
}

async function answerRound(page: Page, index: number): Promise<void> {
  await page.waitForFunction((i) => window.__city?.state().index === i, index);
  const state = await page.evaluate(() => window.__city?.state());
  if (!state) throw new Error('city state missing');
  const { kind, product } = state;
  if (kind === 'windows') {
    const pad = page.locator('.city-panel .kit-pad');
    for (const digit of String(product)) {
      await pad.getByRole('button', { name: digit, exact: true }).tap();
    }
    await pad.getByRole('button', { name: 'Xong' }).tap();
  } else {
    await page.locator(`.city-choices [data-value="${product}"]`).tap();
  }
  await expect(page.locator('.city-panel .feedback')).toContainText('Đúng rồi!');
}

async function checkAllRounds(page: Page, shotPrefix: string): Promise<void> {
  for (let i = 0; i < 5; i++) {
    await page.waitForFunction((n) => window.__city?.state().index === n, i);
    const kind = await page.evaluate(() => window.__city?.state().kind);
    if (kind === 'windows') {
      // Two hints (rung 2 splits the windows into 5 + rest) so the band chips
      // appear, then check those too; rung 1 alone adds no chips.
      for (let h = 0; h < 2; h++) await page.locator('.city-hint-button').tap();
      await expect(page.locator('.city-hint')).toHaveAttribute('data-rung', '2');
      await expect(page.locator('.city-chip--band-a')).toBeVisible();
      await expectChipsClear(page, 1);
    } else {
      await expectChipsClear(page, 1);
    }
    await expectHintTarget(page);
    await page.screenshot({ path: `test-results/city-badges/${shotPrefix}-round${i}.png` });
    await answerRound(page, i);
    // "Tiếp tục" after the last round too: it is the tap that closes the level.
    await page.locator('.city-next').tap();
  }
  await expect(page.locator('.city-done')).toBeVisible();
}

test('phone: chips stay clear of VLM and the hint is a 44px target, all rounds', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'phone layout');
  await enterCity(page);
  await checkAllRounds(page, 'phone');
});

test('tablet portrait: chips stay clear of VLM and the hint is a 44px target, all rounds', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'tablet layout');
  await enterCity(page);
  await checkAllRounds(page, 'tablet');
});
