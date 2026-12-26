// Runs cut short in Safari's engine, the one the children's iPads use: whether a run is kept, and
// taken only once its page is gone, rests on that engine's storage and locks.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import {
  answerGardenRound,
  enterGarden,
  SAVED_NOTE,
  startedAgain,
  wallet,
} from './play-part-of-a-run';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.skip(({ browserName }) => browserName !== 'webkit', "Safari's engine only");

const NOTHING = { xp: 0, coins: 0, eCoins: 0 };
const ONE_ANSWER = { xp: 10, coins: 5, eCoins: 0 };

test('a reload keeps the answers, once', async ({ page }) => {
  await enterGarden(page);
  await answerGardenRound(page);
  await page.reload();
  await startedAgain(page);
  await expect(page.locator('#toast')).toHaveText(`${SAVED_NOTE}: +10 XP, +5 xu.`);
  expect(await wallet(page)).toEqual(ONE_ANSWER);

  await page.reload();
  await startedAgain(page);
  expect(await wallet(page), 'written once').toEqual(ONE_ANSWER);
});

test('a run is left to the page that plays it until that page is gone', async ({
  page,
  context,
}) => {
  await enterGarden(page);
  await answerGardenRound(page);
  const second = await context.newPage();
  await second.goto('/');
  await startedAgain(second);
  expect(await wallet(second)).toEqual(NOTHING);

  await page.close();
  await second.reload();
  await startedAgain(second);
  await expect(second.locator('#toast')).toHaveText(`${SAVED_NOTE}: +10 XP, +5 xu.`);
  expect(await wallet(second)).toEqual(ONE_ANSWER);
});
