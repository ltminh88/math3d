// LOOK workbook number-pictures on stage 6 (the first stage with the words for a story): a
// two-round workbook script (test seam `startWorkbookScript`) numbers one board right first time,
// then one board in a wrong order: the check marks exactly the misplaced pictures, a line says
// why "Kiểm tra" stays closed on the same board, untapping a number moves the higher ones down,
// and the fixed board pays nothing. No hint is offered. Both rounds record under
// `en-lwb-picture-order`. Targets are at least 64 px and the board fits 360 px. Input goes only
// through `presser` (tap on touch).
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import {
  bootForWorkbook,
  checkButton,
  coinsPaid,
  expectNumbers,
  expectTouchSized,
  picture,
  startScript,
  storyOrder,
} from './look-wb-number-pictures-helpers';
import { presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const STAGE = 6;

test('number-pictures: one board right first time, one fixed after a marked check for no coins', async ({
  page,
}, info) => {
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const coinsBefore = await bootForWorkbook(page, press, STAGE);
  await startScript(page, 2, 11, STAGE);
  expect(await page.evaluate(() => window.__game?.island.state()?.skillId)).toBe(
    'en-lwb-picture-order',
  );
  await expect(page.locator('.english-np-picture')).toHaveCount(3);
  await expect(page.locator('.english-cue')).toContainText('1, 2, 3.');
  const lines = await page.locator('.english-np-line').count();
  expect(lines).toBeGreaterThanOrEqual(2);
  expect(lines).toBeLessThanOrEqual(3);
  await expect(page.locator('.english-np-line-speaker')).toHaveCount(lines);
  await expect(page.locator('.english-hint')).toBeHidden();
  await expect(checkButton(page)).toBeDisabled();
  await expect(page.locator('.english-np-status')).toBeHidden();
  await expectTouchSized(page);

  const first = await storyOrder(page);
  for (const index of first) await press(picture(page, index));
  await expectNumbers(page, { [first[0] as number]: '1', [first[1] as number]: '2' });
  await press(checkButton(page));
  await expect(page.locator('.english-feedback')).toHaveText('Đúng rồi! Giỏi lắm.');
  await expect(page.locator('.english-np-picture.correct')).toHaveCount(3);
  await expect(page.locator('.english-np-picture.revealed')).toHaveCount(0);
  await press(page.locator('.english-next'));
  await expect.poll(() => page.evaluate(() => window.__game?.island.state()?.round)).toBe(2);

  const [a, b, c] = (await storyOrder(page)) as [number, number, number];
  for (const index of [b, a, c]) await press(picture(page, index));
  await expectNumbers(page, { [b]: '1', [a]: '2', [c]: '3' });
  await press(checkButton(page));
  await expect(page.locator('.english-feedback')).toHaveText(
    'Có hình chưa đúng số. Bạn đọc lại từng dòng rồi sửa các hình có dấu ✗ nhé.',
  );
  await expect(page.locator('.english-np-picture.wrong')).toHaveCount(2);
  await expect(picture(page, a)).toHaveClass(/wrong/);
  await expect(picture(page, b)).toHaveClass(/wrong/);
  await expect(picture(page, c)).not.toHaveClass(/wrong/);
  await expect(checkButton(page)).toBeDisabled();
  await expect(page.locator('.english-np-status')).toHaveText(
    'Thứ tự này vừa kiểm tra rồi. Bạn đổi số khác rồi bấm Kiểm tra nhé.',
  );
  await expect(page.locator('.english-next')).toBeHidden();
  await expect(page.locator('.english-hint')).toBeHidden();

  await press(picture(page, b));
  await expectNumbers(page, { [b]: '', [a]: '1', [c]: '2' });
  await expect(page.locator('.english-np-status')).toBeHidden();
  await press(picture(page, c));
  await press(picture(page, b));
  await press(picture(page, c));
  await expectNumbers(page, { [a]: '1', [b]: '2', [c]: '3' });
  await expect(checkButton(page)).toBeEnabled();
  await press(checkButton(page));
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
  // (no first-clear bonus: the stage is already cleared).
  expect(await coinsPaid(page)).toBe(coinsBefore + 5);
  expect(errors).toEqual([]);
});
