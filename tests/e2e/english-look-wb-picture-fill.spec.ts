// LOOK workbook picture fill: a workbook script (test seam `startWorkbookScript`) on stage 3 asks
// the U2 toys pattern skill for a picture fill: the answer's picture above the sentence and at
// least 3 word options with no pictures, so the child reads them. One round right first time, one
// wrong then right (the second-try reward), then a plain fill of the same skill that the script
// does not ask a picture for. Options are at least 64 px tall and stay inside 360 px.
// Input goes only through `presser` (tap on touch).
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { bootForWorkbook, coinsPaid } from './look-wb-number-pictures-helpers';
import {
  currentAnswer,
  expectTargets,
  feedback,
  nextRound,
  runState,
  startSlots,
} from './look-wb-variants-helpers';
import { presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const STAGE = 3;
const PICTURE_FILL = {
  skillId: 'en-look-u2-pattern',
  kind: 'fill-pattern',
  pictureFill: true,
} as const;
const SLOTS = [
  PICTURE_FILL,
  PICTURE_FILL,
  { skillId: 'en-look-u2-pattern', kind: 'fill-pattern' },
] as const;

async function answerIndex(page: Page): Promise<number> {
  const expected = await currentAnswer(page);
  if (expected?.kind !== 'fill-pattern') throw new Error('no fill answer');
  return expected.index;
}

const option = (page: Page, index: number) =>
  page.locator(`.english-choice[data-choice-index="${index}"]`);

/** The prompt picture is visible, and the options are at least 3 words with no picture. */
async function expectPictureFill(page: Page): Promise<void> {
  await expect(page.locator('.english-fill__picture')).toBeVisible();
  const options = page.locator('.english-fill-option');
  expect(await options.count()).toBeGreaterThanOrEqual(3);
  await expect(
    options.locator('img, .english-picture-emoji, .english-fill-option__picture'),
  ).toHaveCount(0);
  for (const text of await options.allTextContents()) expect(text).toMatch(/^[a-z]+$/);
}

test('picture fill: one right, one wrong then right, and a plain fill without pictures', async ({
  page,
}, info) => {
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const coinsBefore = await bootForWorkbook(page, press, STAGE);
  await startSlots(page, SLOTS, 7, STAGE);
  expect((await runState(page))?.skillId).toBe('en-look-u2-pattern');
  await expectPictureFill(page);
  await expectTargets(page.locator('.english-fill-option'), 64, page);
  await press(option(page, await answerIndex(page)));
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
  await nextRound(page, press, 2);

  await page.setViewportSize({ width: 360, height: 740 });
  await expectTargets(page.locator('.english-fill-option'), 64, page);
  await expectPictureFill(page);
  const right = await answerIndex(page);
  await press(option(page, right === 0 ? 1 : 0));
  await expect(feedback(page)).toHaveText('Từ này chưa đúng chỗ trống. Bạn thử từ khác nhé.');
  await press(option(page, right));
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
  await nextRound(page, press, 3);

  await expect(page.locator('.english-widget[data-kind="fill-pattern"]')).toBeVisible();
  await expect(page.locator('.english-fill-option')).toHaveCount(0);
  await expect(page.locator('.english-fill__picture')).toHaveCount(0);
  await press(option(page, await answerIndex(page)));
  await press(page.locator('.english-next'));
  await expect(page.locator('.english-test-summary')).toHaveText('Bạn đúng 3/3 câu.');
  const stat = () =>
    page.evaluate(() => window.__game?.snapshot()?.factStats['sk:en-look-u2-pattern']);
  await expect.poll(async () => (await stat())?.correct).toBe(3);
  // First try 5, second try 2, the plain fill 5 (no first-clear bonus: the stage is cleared).
  expect(await coinsPaid(page)).toBe(coinsBefore + 5 + 2 + 5);
  expect(errors).toEqual([]);
});
