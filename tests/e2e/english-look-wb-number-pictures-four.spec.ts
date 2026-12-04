// LOOK workbook number-pictures, a 4-picture board (stage 12, the first stage with a 4-step
// story): after numbering all four pictures "Kiểm tra" is on screen without scrolling, at the
// project's own size and at 360 × 740, and no number badge covers its picture. Two wrong checks
// show the right order in the neutral "revealed" style (not the green solved one) and pay
// nothing. Input goes only through `presser` (tap on touch).
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import {
  bootForWorkbook,
  checkButton,
  coinsPaid,
  expectBadgesClearOfPictures,
  expectNumbers,
  expectTouchSized,
  picture,
  startScript,
  storyOrder,
} from './look-wb-number-pictures-helpers';
import { presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const STAGE = 12;

/** The first seed whose one-round script deals a 4-picture board. */
async function startFourPictureBoard(page: Page): Promise<void> {
  for (let seed = 1; seed <= 40; seed++) {
    await startScript(page, 1, seed, STAGE);
    if ((await page.locator('.english-np-picture').count()) === 4) return;
    await page.evaluate(() => window.__game?.island.abort());
  }
  throw new Error('no 4-picture board in seeds 1–40');
}

for (const size of ['project', '360x740'] as const) {
  test(`number-pictures: a 4-picture board fits (${size}) and reveals after two wrong checks`, async ({
    page,
  }, info) => {
    const press = presser(info);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    if (size === '360x740') await page.setViewportSize({ width: 360, height: 740 });
    const coinsBefore = await bootForWorkbook(page, press, STAGE);
    await startFourPictureBoard(page);
    await expect(page.locator('.english-cue')).toContainText('1, 2, 3, 4.');
    await expectTouchSized(page);

    const [a, b, c, d] = (await storyOrder(page)) as [number, number, number, number];
    for (const index of [a, b, d, c]) await press(picture(page, index));
    await expectNumbers(page, { [a]: '1', [b]: '2', [d]: '3', [c]: '4' });
    await expectBadgesClearOfPictures(page);
    await expect(checkButton(page)).toBeEnabled();
    await expect(checkButton(page)).toBeInViewport({ ratio: 1 });
    await press(checkButton(page));
    await expect(page.locator('.english-np-picture.wrong')).toHaveCount(2);
    await expect(page.locator('.english-np-status')).toBeVisible();

    await press(picture(page, a));
    await press(picture(page, a));
    await expectNumbers(page, { [b]: '1', [d]: '2', [c]: '3', [a]: '4' });
    await expect(checkButton(page)).toBeInViewport({ ratio: 1 });
    await press(checkButton(page));

    await expect(page.locator('.english-feedback')).toHaveText(
      'Hết 2 lần thử rồi, bạn xem đáp án đúng nhé.',
    );
    await expectNumbers(page, { [a]: '1', [b]: '2', [c]: '3', [d]: '4' });
    await expect(page.locator('.english-np-picture.revealed')).toHaveCount(4);
    await expect(page.locator('.english-np-picture.correct')).toHaveCount(0);
    await expect(page.locator('.english-np-status')).toBeHidden();
    await press(page.locator('.english-next'));
    await expect(page.locator('.english-test-summary')).toHaveText('Bạn đúng 0/1 câu.');
    expect(await coinsPaid(page)).toBe(coinsBefore);
    expect(errors).toEqual([]);
  });
}
