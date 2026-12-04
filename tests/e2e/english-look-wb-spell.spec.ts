// LOOK workbook spelling: a two-round workbook script (test seam `startWorkbookScript`) on stage 9
// spells one word right first time, then one word wrong twice: the second miss places a letter for
// the child (a hint) and Check waits for the child's next move; the child finishes it and the round
// pays nothing. A wrong check keeps the letters in the slots, marked, and Check waits until a letter
// moves. A third word takes one hint (one placed letter, and the run says so) and pays the
// second-try coins. All rounds record under `en-lwb-spell`. Letter tiles are at least 44 px, Check 64 px, all inside 360 px. Input goes
// only through `presser` (tap on touch).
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
import { type Press, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const STAGE = 9;
const SLOTS = [
  { skillId: 'en-lwb-spell', kind: 'order-words' },
  { skillId: 'en-lwb-spell', kind: 'order-words' },
  { skillId: 'en-lwb-spell', kind: 'order-words' },
] as const;

async function letters(page: Page): Promise<string[]> {
  const expected = await currentAnswer(page);
  if (expected?.kind !== 'order-words') throw new Error('no spelling answer');
  return [...expected.words];
}

const bankTile = (page: Page, letter: string) =>
  page.locator('.english-bank .english-tile').filter({ hasText: new RegExp(`^${letter}$`) });

async function place(page: Page, press: Press, order: readonly string[]): Promise<void> {
  for (const letter of order) await press(bankTile(page, letter).first());
}

async function clearSlots(page: Page, press: Press, from: number): Promise<void> {
  const slots = page.locator('.english-slot');
  for (let i = from; i < (await slots.count()); i++) {
    const tile = slots.nth(i).locator('.english-tile');
    if ((await tile.count()) > 0) await press(tile);
  }
}

const slotText = (page: Page): Promise<string[]> =>
  page.locator('.english-slot').evaluateAll((els) => els.map((el) => el.textContent ?? ''));

test('spelling: right first time pays full, a placed letter counts as a miss', async ({
  page,
}, info) => {
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const coinsBefore = await bootForWorkbook(page, press, STAGE);
  await startSlots(page, SLOTS, 5, STAGE);
  expect((await runState(page))?.skillId).toBe('en-lwb-spell');
  await expect(page.locator('.english-spell__picture')).toBeVisible();
  await expect(page.locator('.english-cue')).toHaveText(
    'Nhìn hình, nghe từ rồi xếp các chữ cái cho đúng.',
  );

  const first = await letters(page);
  await expect(page.locator('.english-slot')).toHaveCount(first.length);
  for (const tile of await page.locator('.english-tile').allTextContents()) {
    expect(tile).toMatch(/^[a-z]$/);
  }
  await expectTargets(page.locator('.english-tile'), 44, page);
  await place(page, press, first);
  await expectTargets(page.locator('.english-check'), 64, page);
  await press(page.locator('.english-check'));
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
  await nextRound(page, press, 2);

  const word = await letters(page);
  const wrong = [...word.slice(1), word[0] as string];
  await place(page, press, wrong);
  await press(page.locator('.english-check'));
  await expect(feedback(page)).toHaveText(
    'Các chữ cái chưa đúng thứ tự. Bạn nghe lại từ rồi xếp lại nhé.',
  );
  await expect(page.locator('.english-slot .english-tile.wrong')).toHaveCount(word.length);
  expect((await runState(page))?.hintRung).toBe(0);

  await expect(page.locator('.english-check')).toBeDisabled();
  const lastSlot = page.locator('.english-slot').last().locator('.english-tile');
  await press(lastSlot);
  await press(bankTile(page, wrong[wrong.length - 1] as string).first());
  await expect(page.locator('.english-check')).toBeEnabled();
  await press(page.locator('.english-check'));
  await expect(feedback(page)).toHaveText('Mình đặt giúp bạn một chữ cái rồi. Bạn xếp tiếp nhé.');
  expect((await slotText(page))[0]).toBe(word[0]);
  await expect(page.locator('.english-check')).toBeDisabled();
  await expect(page.locator('.english-slot').first().locator('.english-tile')).not.toHaveClass(
    /wrong/,
  );
  expect((await runState(page))?.hintRung).toBeGreaterThanOrEqual(1);

  await page.setViewportSize({ width: 360, height: 740 });
  await expectTargets(page.locator('.english-tile'), 44, page);
  await clearSlots(page, press, 1);
  await place(page, press, word.slice(1));
  await expectTargets(page.locator('.english-check'), 64, page);
  await press(page.locator('.english-check'));
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
  expect(await slotText(page)).toEqual(word);
  await nextRound(page, press, 3);

  const third = await letters(page);
  await press(page.locator('.english-hint'));
  await expect.poll(async () => (await slotText(page))[0]).toBe(third[0]);
  await expect(feedback(page)).toHaveText('Một chữ đã được đặt đúng chỗ.');
  await place(page, press, third.slice(1));
  await press(page.locator('.english-check'));
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');

  await press(page.locator('.english-next'));
  await expect(page.locator('.english-test-summary')).toHaveText('Bạn đúng 3/3 câu.');
  const stat = () => page.evaluate(() => window.__game?.snapshot()?.factStats['sk:en-lwb-spell']);
  await expect.poll(async () => (await stat())?.correct).toBe(3);
  // First try 5, two misses and a placed letter 0, one placed letter by a hint 2.
  expect(await coinsPaid(page)).toBe(coinsBefore + 5 + 2);
  expect(errors).toEqual([]);
});
