// LOOK workbook sentence match: a three-round workbook script (test seam `startWorkbookScript`) on
// stage 12 matches one board of 3 sentences to pictures right first time, then one board with a
// wrong pair first (the second-try reward, as for any match), then one board where a hint locks a
// pair (it counts as a miss: the second-try reward). All rounds record under
// `en-lwb-sentence-match`. Cards are at least 64 px tall, and at 360×740 no sentence overflows
// its card. Input goes only through `presser` (tap on touch).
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

const STAGE = 12;
const SLOTS = [
  { skillId: 'en-lwb-sentence-match', kind: 'match-pairs' },
  { skillId: 'en-lwb-sentence-match', kind: 'match-pairs' },
  { skillId: 'en-lwb-sentence-match', kind: 'match-pairs' },
] as const;

async function pairs(page: Page): Promise<{ word: string; picture: string }[]> {
  const expected = await currentAnswer(page);
  if (expected?.kind !== 'match-pairs') throw new Error('no sentence-match answer');
  return [...expected.pairs];
}

const sentenceCard = (page: Page, sentence: string) =>
  page.locator('.english-pair-word').filter({ hasText: sentence });
const pictureCard = (page: Page, sentence: string) =>
  page.locator(`.english-pair-picture[aria-label="${sentence}"]`);

async function match(page: Page, press: Press, sentence: string, pictureOf: string) {
  await press(sentenceCard(page, sentence));
  await press(pictureCard(page, pictureOf));
}

/** Every sentence card is at least 64 px tall and its text fits inside it. */
async function expectCardsFit(page: Page): Promise<void> {
  await expectTargets(page.locator('.english-pair-word, .english-pair-picture'), 64, page);
  const overflow = await page
    .locator('.english-pair-word')
    .evaluateAll((els) =>
      els
        .filter((el) => el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight)
        .map((el) => el.textContent),
    );
  expect(overflow).toEqual([]);
}

test('sentence match: one board right first time, one with a wrong pair first', async ({
  page,
}, info) => {
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const coinsBefore = await bootForWorkbook(page, press, STAGE);
  await startSlots(page, SLOTS, 3, STAGE);
  expect((await runState(page))?.skillId).toBe('en-lwb-sentence-match');
  await expect(page.locator('.english-cue')).toHaveText(
    'Đọc từng câu rồi nối với hình đúng của nó.',
  );
  await expect(page.locator('.english-pair-columns--sentences')).toBeVisible();

  const first = await pairs(page);
  expect(first).toHaveLength(3);
  await expectCardsFit(page);
  for (const pair of first) await match(page, press, pair.word, pair.word);
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
  await nextRound(page, press, 2);

  await page.setViewportSize({ width: 360, height: 740 });
  const board = await pairs(page);
  expect(board).toHaveLength(3);
  await expectCardsFit(page);
  const [a, b] = board;
  if (!a || !b) throw new Error('a sentence board has at least two pairs');
  await match(page, press, a.word, b.word);
  await expect(feedback(page)).toHaveText('Cặp này chưa đúng. Bạn thử nối lại nhé.');
  await expect(page.locator('.english-pair-word.matched')).toHaveCount(0);
  for (const pair of board) await match(page, press, pair.word, pair.word);
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
  await expect(page.locator('.english-pair-word.matched')).toHaveCount(board.length);
  await expectCardsFit(page);
  await nextRound(page, press, 3);

  const hinted = await pairs(page);
  expect(hinted).toHaveLength(3);
  await press(page.locator('.english-hint'));
  await expect(feedback(page)).toHaveText('Một cặp đã được nối đúng.');
  await expect(page.locator('.english-pair-word.matched')).toHaveCount(1);
  for (const pair of hinted) {
    if (await sentenceCard(page, pair.word).isDisabled()) continue;
    await match(page, press, pair.word, pair.word);
  }
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');

  await press(page.locator('.english-next'));
  await expect(page.locator('.english-test-summary')).toHaveText('Bạn đúng 3/3 câu.');
  const stat = () =>
    page.evaluate(() => window.__game?.snapshot()?.factStats['sk:en-lwb-sentence-match']);
  await expect.poll(async () => (await stat())?.correct).toBe(3);
  // First try 5, one wrong pair 2, one pair locked by the hint 2.
  expect(await coinsPaid(page)).toBe(coinsBefore + 5 + 2 + 2);
  expect(errors).toEqual([]);
});
