// Two child profiles (two-child-profiles plan, phase 1): "Ai đang chơi?" opens every time, each
// child earns into their own wallet, and switching back shows the other child's coins intact.
// The grade-1 child plays only English (phase 3): she earns through her English-home daily.
// Every step is a tap on touch projects (the children play on an iPad).
import { type Locator, type Page, type TestInfo, test } from '@playwright/test';
import {
  expect,
  pickProfile,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';
import { readTableQuestion } from './table-question-parser';
import { dragTraceLetter } from './trace-letter-drag';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

// Stand-in names (src/store/roster-identities.ts): no real name in a test file or its traces.
const MINH = 'Anh Thử';
const LINH = 'Em Thử';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(
    (names) => {
      (globalThis as { __ROSTER_NICKNAMES__?: unknown }).__ROSTER_NICKNAMES__ = names;
    },
    { grade3: MINH, grade1: LINH },
  );
});

function presser(info: TestInfo): (target: Locator) => Promise<void> {
  return info.project.use.hasTouch === true ? (t) => t.tap() : (t) => t.click();
}

/** Plays from the menu: answers `answers` practice questions right (+5 coins each), closes. */
async function earnPracticeCoins(
  page: Page,
  press: (target: Locator) => Promise<void>,
  answers: number,
): Promise<void> {
  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);
  await press(page.locator('#learn'));
  await press(page.locator('#practice-all'));
  for (let i = 0; i < answers; i++) {
    const { answer } = await readTableQuestion(page.locator('#dialog-content'));
    await press(page.locator(`.answer[data-value="${answer}"]`));
    await expect(page.locator('#feedback')).toHaveClass(/success/);
    if (i < answers - 1) await press(page.locator('#next-question'));
  }
  await waitDialogSettled(page);
  await press(page.locator('#close-dialog'));
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
}

/**
 * The grade-1 child plays her daily from the English home: one traced letter (+5 English
 * coins) and the day's finish (+10 coins). Only the trace skill was learned, so the day is
 * that one letter; the finish screen shows once both commits are saved.
 */
async function earnEnglishDaily(page: Page, press: (target: Locator) => Promise<void>) {
  await expect(page.locator('#english-home')).toBeVisible();
  await page.evaluate(() => window.__game?.seedStageProgress('island', [1]));
  await page.evaluate(() => window.__game?.seedFactStats({ 'sk:en-trace-lower': { box: 1 } }));
  await press(page.locator('#english-home-daily'));
  await waitDialogSettled(page);
  await page.waitForFunction(() => window.__daily?.state()?.skillId === 'en-trace-lower');
  await dragTraceLetter(page);
  await press(page.locator('.daily-next'));
  await expect(page.locator('#daily-back')).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => window.__game?.snapshot()?.daily?.dailyStreak))
    .toBe(1);
  await press(page.locator('#daily-back'));
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
}

async function switchPlayerFromSettings(
  page: Page,
  press: (target: Locator) => Promise<void>,
): Promise<void> {
  await press(page.locator('#settings'));
  await waitDialogSettled(page);
  await press(page.locator('#switch-player'));
  await expect(page.locator('#profile-picker')).toBeVisible();
}

test('each child keeps their own coins; switching back shows them intact', async ({
  page,
}, info) => {
  const press = presser(info);
  await page.goto('/');
  await waitForStoreBoot(page, { keepPicker: true });

  const picker = page.locator('#profile-picker');
  await expect(picker.getByRole('heading')).toHaveText('Ai đang chơi?');
  await expect(picker.locator('.profile-card .profile-name')).toHaveText([MINH, LINH]);
  await expect(picker.locator('.profile-card .profile-grade')).toHaveText(['Lớp 3', 'Lớp 1']);
  // First launch: the older child holds the device's progress and is highlighted.
  await expect(picker.locator('.profile-card.selected')).toContainText(MINH);
  await expect(picker.locator('.profile-card .profile-face')).toHaveText(['👦', '👧']);
  const cardBox = await picker.locator('.profile-card').first().boundingBox();
  expect(cardBox?.height ?? 0).toBeGreaterThanOrEqual(44);
  // The game behind the picker cannot be reached while it is open.
  await expect(page.locator('#welcome')).toHaveJSProperty('inert', true);

  await pickProfile(page, MINH);
  // A closed picker keeps no card, so no name stays in the page.
  await expect(picker.locator('.profile-card')).toHaveCount(0);
  await expect(page.locator('#welcome')).toHaveJSProperty('inert', false);
  await earnPracticeCoins(page, press, 1);
  await expect(page.locator('#coins')).toHaveText('5');

  await switchPlayerFromSettings(page, press);
  await expect(picker.locator('.profile-card.selected')).toContainText(MINH);
  await pickProfile(page, LINH);
  await expect(page.locator('#coins')).toHaveText('0');
  await expect(page.locator('#play')).toHaveText(/Bắt đầu phiêu lưu/);
  await expect(page.locator('#avatar-face')).toHaveText('👧');

  await earnEnglishDaily(page, press);
  await expect(page.locator('#ecoins')).toHaveText('5');
  await expect(page.locator('#coins')).toHaveText('10');

  await switchPlayerFromSettings(page, press);
  await pickProfile(page, MINH);
  await expect(page.locator('#welcome')).toBeVisible();
  await expect(page.locator('#coins')).toHaveText('5');
  await expect(page.locator('#ecoins')).toHaveText('0');
  await expect(page.locator('#play')).toHaveText(/Tiếp tục phiêu lưu/);
  await expect(page.locator('#avatar-face')).toHaveText('👦');

  // A new visit asks again, highlights the last child, and both wallets survived the reload.
  await page.reload();
  await waitForStoreBoot(page, { keepPicker: true });
  await expect(picker.locator('.profile-card.selected')).toContainText(MINH);
  await pickProfile(page, LINH);
  await expect(page.locator('#english-home')).toBeVisible();
  await expect(page.locator('#ecoins')).toHaveText('5');
  await expect(page.locator('#coins')).toHaveText('10');
  await switchPlayerFromSettings(page, press);
  await pickProfile(page, MINH);
  await expect(page.locator('#coins')).toHaveText('5');
});

test('a reset wipes only the child playing and keeps their character', async ({ page }, info) => {
  const press = presser(info);
  await page.goto('/');
  await waitForStoreBoot(page, { keepPicker: true });
  await pickProfile(page, MINH);
  await earnPracticeCoins(page, press, 1);
  await switchPlayerFromSettings(page, press);
  await pickProfile(page, LINH);
  await earnEnglishDaily(page, press);
  await expect(page.locator('#ecoins')).toHaveText('5');
  await expect(page.locator('#coins')).toHaveText('10');
  await expect(page.locator('#avatar-face')).toHaveText('👧');

  await press(page.locator('#settings'));
  await waitDialogSettled(page);
  await press(page.locator('#reset-progress'));
  await waitDialogSettled(page);
  await expect(page.locator('#reset-who')).toContainText(LINH);
  await press(page.locator('#confirm-reset'));
  await expect(page.locator('#english-home')).toBeVisible();
  await expect(page.locator('#welcome')).toBeHidden();
  await expect(page.locator('#coins')).toHaveText('0');
  await expect(page.locator('#ecoins')).toHaveText('0');
  await expect(page.locator('#avatar-face')).toHaveText('👧');
  // The reset is saved in the background: reload only once the store holds it.
  await page.waitForFunction(() => {
    const wallet = window.__game?.snapshot()?.wallet;
    return wallet?.coins === 0 && wallet.eCoins === 0;
  });

  await page.reload();
  await waitForStoreBoot(page, { keepPicker: true });
  await pickProfile(page, LINH);
  await expect(page.locator('#coins')).toHaveText('0');
  await expect(page.locator('#ecoins')).toHaveText('0');
  await expect(page.locator('#avatar-face')).toHaveText('👧');
  await switchPlayerFromSettings(page, press);
  await pickProfile(page, MINH);
  await expect(page.locator('#coins')).toHaveText('5');
});
