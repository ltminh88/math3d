// Two child profiles, phase 2: the older child's English handwriting and letter picks pay
// praise only (no coins, no XP, no pop); the younger child keeps the paid tiers. The day plans
// one item — only the trace skill was learned — so the letter is the whole run. The older child
// earns half on any other CEC item: a first-try word answer pays +2 English coins, not +5.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { dragTraceLetter, installPopLog, popLog } from './trace-letter-drag';
import {
  expectEnglishHomeOnly,
  GRADE1_NAME,
  GRADE3_NAME,
  openAs,
  type Press,
  presser,
} from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const wallet = (page: Page) =>
  page.evaluate(() => {
    const snap = window.__game?.snapshot();
    return { coins: snap?.wallet.coins ?? -1, eCoins: snap?.wallet.eCoins ?? -1 };
  });
const dailyStreak = (page: Page) =>
  page.evaluate(() => window.__game?.snapshot()?.daily?.dailyStreak ?? 0) as Promise<number>;

/** The day's answers and its finish (+10 T coins) are committed: the streak is counted. */
async function waitDayCommitted(page: Page, coinsBefore: number): Promise<void> {
  await expect.poll(() => dailyStreak(page)).toBe(1);
  expect((await wallet(page)).coins).toBe(coinsBefore + 10);
}

async function seedTraceDay(page: Page): Promise<void> {
  await page.evaluate(() => window.__game?.seedFactStats({ 'sk:en-trace-lower': { box: 1 } }));
}

async function playTheTraceDay(page: Page, press: Press, open: () => Promise<void>) {
  await open();
  await expect(page.locator('#dialog')).toHaveAttribute('open', '');
  await waitDialogSettled(page);
  await page.waitForFunction(() => '__daily' in window);
  const state = await page.evaluate(() => window.__daily?.state());
  expect(state?.total).toBe(1);
  expect(state?.skillId).toBe('en-trace-lower');
  await installPopLog(page);
  await dragTraceLetter(page);
  await expect(page.locator('#dialog-content .feedback')).toHaveText('Đúng rồi! Giỏi lắm.');
  await press(page.locator('.daily-next'));
  await expect(page.locator('#daily-back')).toBeVisible();
}

test('grade 3: a traced letter earns praise but no English coins', async ({ page }, info) => {
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await openAs(page, GRADE3_NAME);
  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await seedTraceDay(page);
  const before = await wallet(page);
  expect(await dailyStreak(page)).toBe(0);
  await playTheTraceDay(page, press, () => press(page.locator('#open-daily')));
  expect(await popLog(page)).toEqual([]);
  await expect(page.locator('#dialog-content')).not.toContainText('xu tiếng Anh');
  await waitDayCommitted(page, before.coins);
  expect((await wallet(page)).eCoins).toBe(before.eCoins);
  await expect(page.locator('#ecoins')).toHaveText(String(before.eCoins));
  expect(errors).toEqual([]);
});

test('grade 1: a traced letter pays +5 English coins', async ({ page }, info) => {
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await openAs(page, GRADE1_NAME);
  await expectEnglishHomeOnly(page);
  await page.evaluate(() => window.__game?.seedStageProgress('island', [1]));
  await seedTraceDay(page);
  const before = await wallet(page);
  expect(await dailyStreak(page)).toBe(0);
  await playTheTraceDay(page, press, () => press(page.locator('#english-home-daily')));
  expect(await popLog(page)).toEqual(['+5 xu tiếng Anh']);
  await expect(page.locator('#dialog-content')).toContainText('+5 xu tiếng Anh');
  await waitDayCommitted(page, before.coins);
  expect((await wallet(page)).eCoins).toBe(before.eCoins + 5);
  expect(errors).toEqual([]);
});

type Expected = NonNullable<ReturnType<NonNullable<Window['__game']>['island']['currentAnswer']>>;

/** Answers the day's CEC word item right on the first try (the two kinds a word skill draws). */
async function answerWordRight(page: Page, press: Press): Promise<void> {
  const expected = (await page.evaluate(() =>
    window.__game?.island.currentAnswer(),
  )) as Expected | null;
  if (expected?.kind === 'listen-pick-picture') {
    await press(page.locator('.english-choice-grid .english-choice').nth(expected.index));
  } else if (expected?.kind === 'match-pairs') {
    for (const pair of expected.pairs) {
      for (const column of [0, 1]) {
        await press(
          page
            .locator('.english-pair-column')
            .nth(column)
            .getByRole('button', { name: pair.word, exact: true }),
        );
      }
    }
  } else throw new Error(`unexpected word kind ${expected?.kind}`);
}

test('grade 3: a CEC word answered first try pays +2 English coins', async ({ page }, info) => {
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await openAs(page, GRADE3_NAME);
  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.seedFactStats({ 'sk:en-words-a-d': { box: 1 } }));
  const before = await wallet(page);
  await press(page.locator('#open-daily'));
  await expect(page.locator('#dialog')).toHaveAttribute('open', '');
  await waitDialogSettled(page);
  await page.waitForFunction(() => '__daily' in window);
  const state = await page.evaluate(() => window.__daily?.state());
  expect(state?.total).toBe(1);
  expect(state?.skillId).toBe('en-words-a-d');
  await installPopLog(page);
  await answerWordRight(page, press);
  await expect(page.locator('#dialog-content .feedback')).toHaveText('Đúng rồi! Giỏi lắm.');
  expect(await popLog(page)).toEqual(['+2 xu tiếng Anh']);
  await expect(page.locator('#dialog-content')).toContainText('+2 xu tiếng Anh');
  await press(page.locator('.daily-next'));
  await expect(page.locator('#daily-back')).toBeVisible();
  await waitDayCommitted(page, before.coins);
  expect((await wallet(page)).eCoins).toBe(before.eCoins + 2);
  await expect(page.locator('#ecoins')).toHaveText(String(before.eCoins + 2));
  expect(errors).toEqual([]);
});
