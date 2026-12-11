// LOOK workbook (Phase 3): stage 2 (U1, a lesson of 8 rounds) and stage 20 (Starters 1, true/false
// and spelling) play their own scripts to the end, every round answered right first time. Every
// workbook stage is forced ready (test builds only, `globalThis.__LOOK_WB_READY__`), LOOK is seeded
// at 2★ throughout so both stages are open, and the stage is entered from the map list. Answers
// come from `window.__game.island.currentAnswer()`; input goes only through `presser` (tap on
// touch projects).
import { type Locator, type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';
import { type Press, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

type Expected = NonNullable<ReturnType<NonNullable<Window['__game']>['island']['currentAnswer']>>;

const answerOf = (page: Page) =>
  page.evaluate(() => window.__game?.island.currentAnswer()) as Promise<Expected | null>;
const runState = (page: Page) => page.evaluate(() => window.__game?.island.state() ?? null);
const workbook = (page: Page) => page.evaluate(() => window.__lookWb?.state() ?? null);

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const bankTile = (page: Page, text: string): Locator =>
  page
    .locator('.english-bank .english-tile')
    .filter({ hasText: new RegExp(`^${escapeRegExp(text)}$`) })
    .first();

async function openStage(page: Page, press: Press, stage: number): Promise<void> {
  await page.addInitScript(() => {
    (globalThis as { __LOOK_WB_READY__?: unknown }).__LOOK_WB_READY__ = true;
  });
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.seedStageProgress('look', Array(52).fill(2)));
  await press(page.locator('#open-map'));
  await press(page.locator('[data-region="look"]'));
  await press(page.locator('[data-map-level="look-wb"]'));
  const row = page.locator(`#map-detail .map-replay-stage[data-replay-stage="${stage}"]`);
  await expect(row).toBeEnabled();
  await press(row);
  await expect(page.locator('#world-map')).toBeHidden();
  await expect(page.locator('.english-widget')).toBeVisible();
}

/** Answers the live round right first time, whatever its kind. */
async function answerRight(page: Page, press: Press): Promise<void> {
  const expected = await answerOf(page);
  if (!expected) throw new Error('no current answer');
  switch (expected.kind) {
    case 'listen-pick-picture':
    case 'letter-pick':
    case 'fill-pattern':
    case 'read-and-answer':
      await press(page.locator('.english-choice-grid .english-choice').nth(expected.index));
      return;
    case 'true-false':
      await press(page.locator(`.english-tf-choice[data-tf="${expected.value}"]`));
      return;
    case 'match-pairs':
      for (const pair of expected.pairs) {
        const [words, pictures] = [0, 1].map((i) => page.locator('.english-pair-column').nth(i));
        await press((words as Locator).getByRole('button', { name: pair.word, exact: true }));
        await press((pictures as Locator).getByRole('button', { name: pair.word, exact: true }));
      }
      return;
    case 'order-words':
      for (const letter of expected.words) await press(bankTile(page, letter));
      await press(page.locator('.english-check'));
      return;
    case 'sentence-builder':
      for (const card of expected.cards) await press(bankTile(page, card));
      await press(page.locator('.english-sb-check'));
      return;
    case 'place-sticker':
      await press(page.locator(`.english-ps-sticker[data-sticker-index="${expected.sticker}"]`));
      await press(page.locator(`.english-ps-place[data-place-index="${expected.place}"]`));
      await press(page.locator('.english-ps-check'));
      return;
    case 'color-by-text':
      await press(page.locator(`.english-cbt-swatch[data-color-index="${expected.color}"]`));
      await press(page.locator(`.english-cbt-object[data-object-index="${expected.object}"]`));
      await press(page.locator('.english-cbt-check'));
      return;
      await press(page.locator(`.english-vc-option[data-option-index="${expected.index}"]`));
      await press(page.locator('.english-vc-check'));
      return;
    case 'case-pair':
      await press(page.locator(`.english-cp-option[data-option-index="${expected.index}"]`));
      await press(page.locator('.english-cp-check'));
      return;
    default:
      throw new Error(`no answer helper for ${expected.kind}`);
  }
}

async function playToEnd(page: Page, press: Press, stage: number, kinds: string[]) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await openStage(page, press, stage);
  const seen: string[] = [];
  for (let round = 1; round <= 8; round++) {
    await expect.poll(async () => (await runState(page))?.round).toBe(round);
    seen.push((await runState(page))?.kind ?? '');
    await answerRight(page, press);
    await expect(page.locator('.english-feedback')).toHaveText('Đúng rồi! Giỏi lắm.');
    await press(page.locator('.english-next'));
  }
  expect(seen).toEqual(kinds);
  await expect.poll(async () => (await workbook(page))?.done).toBe(true);
  const result = await workbook(page);
  expect(result?.stage).toBe(stage);
  expect(result?.roundsPlayed).toBe(8);
  expect(result?.correctCount).toBe(8);
  expect(result?.stars).toBe(3);
  expect(errors).toEqual([]);
}

test('workbook stage 2 (U1) plays its lesson script to the end', async ({ page }, info) => {
  await playToEnd(page, presser(info), 2, [
    'match-pairs',
    'listen-pick-picture',
    'fill-pattern',
    'order-words',
    'color-by-text',
    'true-false',
    'letter-pick',
    'sentence-builder',
  ]);
});

test('workbook stage 20 (Starters 1) plays true/false and spelling to the end', async ({
  page,
}, info) => {
  await playToEnd(page, presser(info), 20, [
    'true-false',
    'true-false',
    'order-words',
    'true-false',
    'order-words',
    'true-false',
    'order-words',
    'true-false',
  ]);
});
