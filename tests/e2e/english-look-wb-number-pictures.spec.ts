// LOOK workbook number-pictures: a two-round workbook script (test seam `startWorkbookScript`)
// numbers one board right first time, then one board in a wrong order: the check marks exactly
// the misplaced pictures, untapping a number moves the higher ones down, and the fixed board
// pays nothing. No hint is offered. Both rounds record under `en-lwb-picture-order`. Targets are
// at least 64 px and the board fits 360 px. Input goes only through `presser` (tap on touch).
import { type Locator, type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';
import { presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const SLOTS = [
  { skillId: 'en-lwb-picture-order', kind: 'number-pictures' },
  { skillId: 'en-lwb-picture-order', kind: 'number-pictures' },
] as const;

const storyOrder = async (page: Page): Promise<number[]> => {
  const order = await page.evaluate(() => {
    const expected = window.__game?.island.currentAnswer();
    return expected?.kind === 'number-pictures' ? [...expected.order] : null;
  });
  if (!order) throw new Error('no number-pictures answer');
  return order;
};

/** Both wallets: the test seam's recorder pays in T coins, the workbook level in E coins. */
const coinsPaid = (page: Page) =>
  page.evaluate(() => {
    const wallet = window.__game?.snapshot()?.wallet;
    return (wallet?.coins ?? 0) + (wallet?.eCoins ?? 0);
  });

const picture = (page: Page, index: number): Locator =>
  page.locator(`.english-np-picture[data-picture-index="${index}"]`);
const check = (page: Page): Locator => page.locator('.english-np-check');

async function expectNumbers(page: Page, numbers: Record<number, string>): Promise<void> {
  for (const [index, number] of Object.entries(numbers)) {
    await expect(picture(page, Number(index))).toHaveAttribute('data-number', number);
  }
}

async function expectTouchSized(page: Page): Promise<void> {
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

test('number-pictures: one board right first time, one fixed after a marked check for no coins', async ({
  page,
}, info) => {
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);

  await page.evaluate(() => window.__game?.seedStageProgress('look-wb', [1]));
  const coinsBefore = await coinsPaid(page);
  await page.evaluate((slots) => window.__game?.island.startWorkbookScript(slots, 11), SLOTS);
  await expect(page.locator('.english-widget[data-kind="number-pictures"]')).toBeVisible();
  expect(await page.evaluate(() => window.__game?.island.state()?.skillId)).toBe(
    'en-lwb-picture-order',
  );
  await expect(page.locator('.english-np-picture')).toHaveCount(3);
  const lines = await page.locator('.english-np-line').count();
  expect(lines).toBeGreaterThanOrEqual(2);
  expect(lines).toBeLessThanOrEqual(3);
  await expect(page.locator('.english-np-line-speaker')).toHaveCount(lines);
  await expect(page.locator('.english-hint')).toBeHidden();
  await expect(check(page)).toBeDisabled();
  await expectTouchSized(page);

  const first = await storyOrder(page);
  for (const index of first) await press(picture(page, index));
  await expectNumbers(page, { [first[0] as number]: '1', [first[1] as number]: '2' });
  await press(check(page));
  await expect(page.locator('.english-feedback')).toHaveText('Đúng rồi! Giỏi lắm.');
  await expect(page.locator('.english-np-picture.correct')).toHaveCount(3);
  await press(page.locator('.english-next'));
  await expect.poll(() => page.evaluate(() => window.__game?.island.state()?.round)).toBe(2);

  const [a, b, c] = (await storyOrder(page)) as [number, number, number];
  for (const index of [b, a, c]) await press(picture(page, index));
  await expectNumbers(page, { [b]: '1', [a]: '2', [c]: '3' });
  await press(check(page));
  await expect(page.locator('.english-feedback')).toHaveText(
    'Có hình chưa đúng số. Bạn đọc lại từng dòng rồi sửa các hình có dấu ✗ nhé.',
  );
  await expect(page.locator('.english-np-picture.wrong')).toHaveCount(2);
  await expect(picture(page, a)).toHaveClass(/wrong/);
  await expect(picture(page, b)).toHaveClass(/wrong/);
  await expect(picture(page, c)).not.toHaveClass(/wrong/);
  await expect(check(page)).toBeDisabled();
  await expect(page.locator('.english-next')).toBeHidden();
  await expect(page.locator('.english-hint')).toBeHidden();

  await press(picture(page, b));
  await expectNumbers(page, { [b]: '', [a]: '1', [c]: '2' });
  await press(picture(page, c));
  await press(picture(page, b));
  await press(picture(page, c));
  await expectNumbers(page, { [a]: '1', [b]: '2', [c]: '3' });
  await press(check(page));
  await expect(page.locator('.english-feedback')).toHaveText('Đúng rồi! Giỏi lắm.');

  await page.setViewportSize({ width: 360, height: 740 });
  await expectTouchSized(page);

  await press(page.locator('.english-next'));
  await expect(page.locator('.english-test-summary')).toHaveText('Bạn đúng 2/2 câu.');
  const stat = () =>
    page.evaluate(() => window.__game?.snapshot()?.factStats['sk:en-lwb-picture-order']);
  await expect.poll(async () => (await stat())?.correct).toBe(2);
  expect((await stat())?.errs).toHaveLength(1);
  // The first board pays the full 5 coins; the board fixed after a wrong check pays nothing
  // (no first-clear bonus: stage 1 is already cleared).
  expect(await coinsPaid(page)).toBe(coinsBefore + 5);
  expect(errors).toEqual([]);
});
