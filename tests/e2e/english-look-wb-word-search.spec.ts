// LOOK workbook word search on stage 13 (review 4: five words in a 7×7 grid): a three-round
// workbook script (test seam `startWorkbookScript`) finds every word right first time, then one
// grid with a wrong line first (the second-try reward), then one grid after the hint lights a
// first letter (it counts as a miss: the second-try reward). A tap on a letter outside the marked
// letter's row and column, or right next to it, only moves the mark; a tap on the marked letter
// lets it go. Neither spends a try. Every letter cell is at least 44 px and inside the
// screen at 360×740. Input goes only through `presser` (tap on touch).
import { type Locator, type Page, test } from '@playwright/test';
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

const STAGE = 13;
const SIZE = 7;
const SLOT = { skillId: 'en-lwb-word-search', kind: 'word-search' } as const;

const cell = (page: Page, index: number): Locator =>
  page.locator(`.english-ws-cell[data-cell="${index}"]`);

async function wordEnds(page: Page): Promise<{ from: number; to: number }[]> {
  const expected = await currentAnswer(page);
  if (expected?.kind !== 'word-search') throw new Error('no word-search answer');
  return [...expected.words];
}

async function findAll(page: Page, press: Press): Promise<void> {
  for (const { from, to } of await wordEnds(page)) {
    await press(cell(page, from));
    await press(cell(page, to));
  }
}

/** A cell in the first word's row or column whose 3+ letter line from the word's start is no
 * word. */
function wrongEnd(ends: readonly { from: number; to: number }[]): { from: number; to: number } {
  const { from } = ends[0] as { from: number; to: number };
  const row = Math.floor(from / SIZE);
  const inLine = [
    ...Array.from({ length: SIZE }, (_, c) => row * SIZE + c).filter(
      (c) => Math.abs(c - from) >= 2,
    ),
    ...Array.from({ length: SIZE }, (_, r) => r * SIZE + (from % SIZE)).filter(
      (c) => Math.abs(c - from) >= 2 * SIZE,
    ),
  ];
  const to = inLine.find(
    (c) => !ends.some((e) => (e.from === from && e.to === c) || (e.to === from && e.from === c)),
  );
  if (to === undefined) throw new Error('no wrong line from the first word');
  return { from, to };
}

async function expectGridFits(page: Page): Promise<void> {
  await expect(page.locator('.english-ws-cell')).toHaveCount(SIZE * SIZE);
  await expectTargets(page.locator('.english-ws-cell'), 44, page);
  await expectTargets(page.locator('.english-ws-word'), 56, page);
}

test('word search: one grid right first time, one with a wrong line, one after a hint', async ({
  page,
}, info) => {
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const coinsBefore = await bootForWorkbook(page, press, STAGE);
  await startSlots(page, [SLOT, SLOT, SLOT], 5, STAGE);
  expect((await runState(page))?.skillId).toBe('en-lwb-word-search');
  await expect(page.locator('.english-widget[data-kind="word-search"]')).toBeVisible();
  await expect(page.locator('.english-ws-word')).toHaveCount(5);
  await expect(page.locator('.english-listen')).toHaveCount(0);
  await expectGridFits(page);

  const [a, b] = [0, SIZE + 1];
  await press(cell(page, a));
  await expect(cell(page, a)).toHaveClass(/selected/);
  await press(cell(page, b));
  await expect(cell(page, b)).toHaveClass(/selected/);
  await expect(cell(page, a)).not.toHaveClass(/selected/);
  await press(cell(page, b));
  await expect(page.locator('.english-ws-cell.selected')).toHaveCount(0);

  const { from } = (await wordEnds(page))[0] as { from: number; to: number };
  const beside = from % SIZE < SIZE - 1 ? from + 1 : from - 1;
  await press(cell(page, beside));
  await press(cell(page, from));
  await expect(cell(page, from)).toHaveClass(/selected/);
  await expect(cell(page, beside)).not.toHaveClass(/selected/);
  await expect(page.locator('.english-ws-cell.wrong')).toHaveCount(0);
  await press(cell(page, from));
  await expect(page.locator('.english-ws-cell.selected')).toHaveCount(0);

  await findAll(page, press);
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
  await expect(page.locator('.english-ws-word.found')).toHaveCount(5);
  await nextRound(page, press, 2);

  await page.setViewportSize({ width: 360, height: 740 });
  await expectGridFits(page);
  const wrong = wrongEnd(await wordEnds(page));
  await press(cell(page, wrong.from));
  await press(cell(page, wrong.to));
  await expect(feedback(page)).toHaveText(
    'Các chữ này chưa phải một từ cần tìm. Bạn nhìn kĩ rồi tìm lại nhé.',
  );
  await expect(page.locator('.english-ws-word.found')).toHaveCount(0);
  await findAll(page, press);
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
  await nextRound(page, press, 3);

  await press(page.locator('.english-hint'));
  await expect(feedback(page)).toHaveText('Bạn nhìn kĩ rồi thử lại nhé.');
  await expect(page.locator('.english-ws-cell.lit')).toHaveCount(0);
  await press(page.locator('.english-hint'));
  await expect(feedback(page)).toHaveText(
    'Chữ cái đầu của một từ đã sáng lên. Bạn tìm chữ cuối của từ đó nhé.',
  );
  await expect(page.locator('.english-ws-cell.lit')).toHaveCount(1);
  await findAll(page, press);
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');

  await press(page.locator('.english-next'));
  await expect(page.locator('.english-test-summary')).toHaveText('Bạn đúng 3/3 câu.');
  const stat = () =>
    page.evaluate(() => window.__game?.snapshot()?.factStats['sk:en-lwb-word-search']);
  await expect.poll(async () => (await stat())?.correct).toBe(3);
  expect((await stat())?.errs).toHaveLength(1);
  // First try 5, one wrong line 2, one first letter lit by the hint 2.
  expect(await coinsPaid(page)).toBe(coinsBefore + 5 + 2 + 2);
  expect(errors).toEqual([]);
});
