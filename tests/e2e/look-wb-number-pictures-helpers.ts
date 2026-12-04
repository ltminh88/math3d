// Shared helpers for the LOOK workbook number-pictures specs: start a scripted workbook run,
// read the story order, address pictures, and check touch sizes and the number badges.
import type { Locator, Page } from '@playwright/test';
import { expect, waitForStoreBoot } from './legacy-live-save-fixtures';
import type { presser } from './two-profiles-stand-in';

export const PICTURE_ORDER_SLOT = {
  skillId: 'en-lwb-picture-order',
  kind: 'number-pictures',
} as const;

/** Boots the game, marks stages 1..`stage` cleared (no first-clear bonus) and returns the coins. */
export async function bootForWorkbook(
  page: Page,
  press: ReturnType<typeof presser>,
  stage: number,
): Promise<number> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);
  const stars = Array.from({ length: stage }, () => 1);
  await page.evaluate((s) => window.__game?.seedStageProgress('look-wb', s), stars);
  return coinsPaid(page);
}

export async function startScript(
  page: Page,
  rounds: number,
  seed: number,
  stage: number,
): Promise<void> {
  const slots = Array.from({ length: rounds }, () => PICTURE_ORDER_SLOT);
  await page.evaluate(([s, sd, st]) => window.__game?.island.startWorkbookScript(s, sd, st), [
    slots,
    seed,
    stage,
  ] as const);
  await expect(page.locator('.english-widget[data-kind="number-pictures"]')).toBeVisible();
}

export async function storyOrder(page: Page): Promise<number[]> {
  const order = await page.evaluate(() => {
    const expected = window.__game?.island.currentAnswer();
    return expected?.kind === 'number-pictures' ? [...expected.order] : null;
  });
  if (!order) throw new Error('no number-pictures answer');
  return order;
}

/** Both wallets: the test seam's recorder pays in T coins, the workbook level in E coins. */
export const coinsPaid = (page: Page): Promise<number> =>
  page.evaluate(() => {
    const wallet = window.__game?.snapshot()?.wallet;
    return (wallet?.coins ?? 0) + (wallet?.eCoins ?? 0);
  });

export const picture = (page: Page, index: number): Locator =>
  page.locator(`.english-np-picture[data-picture-index="${index}"]`);
export const checkButton = (page: Page): Locator => page.locator('.english-np-check');

export async function expectNumbers(page: Page, numbers: Record<number, string>): Promise<void> {
  for (const [index, number] of Object.entries(numbers)) {
    await expect(picture(page, Number(index))).toHaveAttribute('data-number', number);
  }
}

export async function expectTouchSized(page: Page): Promise<void> {
  const width = page.viewportSize()?.width ?? 0;
  const targets = page.locator('.english-np-picture, .english-np-line-speaker, .english-np-check');
  const count = await targets.count();
  expect(count).toBeGreaterThanOrEqual(6);
  for (let i = 0; i < count; i++) {
    const box = await targets.nth(i).boundingBox();
    if (!box) throw new Error('number-pictures target not laid out');
    expect(box.width).toBeGreaterThanOrEqual(64);
    expect(box.height).toBeGreaterThanOrEqual(64);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
  }
}

/** Every visible number badge sits clear of its picture (no overlap of the two boxes). */
export async function expectBadgesClearOfPictures(page: Page): Promise<void> {
  const cells = page.locator('.english-np-picture.numbered');
  const count = await cells.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    const badge = await cells.nth(i).locator('.english-np-badge').boundingBox();
    const art = await cells
      .nth(i)
      .locator('.english-picture-emoji, .english-picture-img')
      .boundingBox();
    if (!badge || !art) throw new Error('badge or picture not laid out');
    const apart =
      badge.x + badge.width <= art.x ||
      art.x + art.width <= badge.x ||
      badge.y + badge.height <= art.y ||
      art.y + art.height <= badge.y;
    expect(apart, `cell ${i}: badge ${JSON.stringify(badge)} art ${JSON.stringify(art)}`).toBe(
      true,
    );
  }
}
