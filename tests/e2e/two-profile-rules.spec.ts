// The per-child rules end to end, in one place: the grade-1 child can open the CEC
// English island and nothing else (every other gate refuses, not just a sample), the
// grade-3 child's letter picks and traced letters pay no coins and no XP while the praise
// and the learning record still land (the sticker stays earned), and the two
// wallets, level progress and stickers never mix across a player switch and a reload.
// Stand-in names only; the daily finish bonus (+10 coins for finishing the day) is the
// day's, not the item's, so the praise-only checks name it separately.
import { type Page, test } from '@playwright/test';
import { LEVEL_GATES } from '../../src/config/level-gate-config';
import { deriveStickers } from '../../src/learning/sticker-book';
import {
  expect,
  pickProfile,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';
import { readTableQuestion } from './table-question-parser';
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
// Boots, a traced letter and a reload in one test: twice the slow budget.
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

type Snapshot = NonNullable<ReturnType<NonNullable<Window['__game']>['snapshot']>>;

async function snapshot(page: Page): Promise<Snapshot> {
  const snap = await page.evaluate(() => window.__game?.snapshot());
  if (!snap) throw new Error('no store snapshot');
  return snap;
}

const stickerEarned = (snap: Snapshot, id: string): boolean =>
  deriveStickers(snap.factStats).find((s) => s.id === id)?.earned ?? false;

async function switchTo(page: Page, press: Press, name: string): Promise<void> {
  await press(page.locator('#settings'));
  await waitDialogSettled(page);
  await press(page.locator('#switch-player'));
  await expect(page.locator('#profile-picker')).toBeVisible();
  await pickProfile(page, name);
}

test('grade 1: every gate but the CEC island refuses, and the island opens', async ({
  page,
}, info) => {
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await openAs(page, GRADE1_NAME);
  await expectEnglishHomeOnly(page);

  // The whole gate table, so a level added later is refused here until the access
  // table says otherwise: math levels and the other English books alike.
  const refused = LEVEL_GATES.map((g) => g.levelId).filter((id) => id !== 'island');
  expect(refused.length).toBeGreaterThan(0);
  for (const levelId of refused) {
    expect(
      await page.evaluate((id) => window.__game?.enterLevel(id), levelId),
      `${levelId} must refuse the grade-1 child`,
    ).toBe('failed');
    expect(await page.evaluate(() => window.__game?.levelRunning())).toBe(false);
  }
  await expectEnglishHomeOnly(page);
  await expect(page.locator('body')).not.toHaveClass(/playing/);

  // The one open door really opens: the first CEC stage starts from its card.
  await press(page.locator('.english-home-card[data-stage="1"]'));
  await expect(page.locator('.island-panel')).toBeVisible();
  await expect(page.locator('.english-run')).toBeVisible();
  expect(await page.evaluate(() => window.__game?.levelRunning())).toBe(true);
  expect(errors).toEqual([]);
});

/** Grade 3 in the world with the daily unlocked and one learned skill as the whole day. */
async function grade3DailyOfOne(page: Page, press: Press, skillId: string): Promise<Snapshot> {
  await openAs(page, GRADE3_NAME);
  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  // At the sticker box already: praise-only must keep the sticker and still move the
  // learning record. (Box advance itself is timed in the app, so the record check below
  // names attempts and correct, which a clean answer always moves.)
  await page.evaluate((id) => window.__game?.seedFactStats({ [`sk:${id}`]: { box: 4 } }), skillId);
  const before = await snapshot(page);
  expect(stickerEarned(before, `sk:${skillId}`)).toBe(true);
  await press(page.locator('#open-daily'));
  await expect(page.locator('#dialog')).toHaveAttribute('open', '');
  await waitDialogSettled(page);
  await page.waitForFunction(() => '__daily' in window);
  const state = await page.evaluate(() => window.__daily?.state());
  expect(state?.total).toBe(1);
  expect(state?.skillId).toBe(skillId);
  await installPopLog(page);
  return before;
}

/** After the praise: no pop, no item pay, the day's finish only, sticker box reached. */
async function expectPraiseOnlyDay(
  page: Page,
  press: Press,
  before: Snapshot,
  skillId: string,
): Promise<void> {
  await expect(page.locator('#dialog-content .feedback')).toHaveText('Đúng rồi! Giỏi lắm.');
  expect(await popLog(page)).toEqual([]);
  await expect(page.locator('#dialog-content')).not.toContainText('xu tiếng Anh');
  await press(page.locator('.daily-next'));
  await expect(page.locator('#daily-back')).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => window.__game?.snapshot()?.daily?.dailyStreak))
    .toBe(1);
  const after = await snapshot(page);
  // The item paid nothing: XP and English coins stand still, and the only coins are
  // the +10 every finished day pays, whatever the day held.
  expect(after.wallet.xp).toBe(before.wallet.xp);
  expect(after.wallet.eCoins).toBe(before.wallet.eCoins);
  expect(after.wallet.coins).toBe(before.wallet.coins + 10);
  // The learning record is the same as a paid answer's, and the sticker stays earned.
  const statBefore = before.factStats[`sk:${skillId}`];
  const statAfter = after.factStats[`sk:${skillId}`];
  expect(statAfter?.attempts).toBe((statBefore?.attempts ?? 0) + 1);
  expect(statAfter?.correct).toBe((statBefore?.correct ?? 0) + 1);
  expect(statAfter?.box).toBeGreaterThanOrEqual(4);
  expect(stickerEarned(after, `sk:${skillId}`)).toBe(true);
}

test('grade 3: a letter pick pays no coins and no XP, praise and sticker stay', async ({
  page,
}, info) => {
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const before = await grade3DailyOfOne(page, press, 'en-letters-a-d');
  const expected = await page.evaluate(() => window.__game?.island.currentAnswer());
  expect(expected?.kind).toBe('letter-pick');
  if (expected?.kind !== 'letter-pick') throw new Error('the day is not a letter pick');
  await press(page.locator('.english-choice-grid .english-choice').nth(expected.index));
  await expectPraiseOnlyDay(page, press, before, 'en-letters-a-d');
  expect(errors).toEqual([]);
});

test('grade 3: a traced letter pays no coins and no XP, praise and sticker stay', async ({
  page,
}, info) => {
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const before = await grade3DailyOfOne(page, press, 'en-trace-lower');
  await dragTraceLetter(page);
  await expectPraiseOnlyDay(page, press, before, 'en-trace-lower');
  expect(errors).toEqual([]);
});

test('wallets, progress and stickers never mix across a switch and a reload', async ({
  page,
}, info) => {
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));

  // The older child earns real practice coins and holds a field stage and a sticker.
  await openAs(page, GRADE3_NAME);
  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);
  await press(page.locator('#learn'));
  await press(page.locator('#practice-all'));
  const { answer } = await readTableQuestion(page.locator('#dialog-content'));
  await press(page.locator(`.answer[data-value="${answer}"]`));
  await expect(page.locator('#feedback')).toHaveClass(/success/);
  await waitDialogSettled(page);
  await press(page.locator('#close-dialog'));
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
  await page.evaluate(() => window.__game?.seedStageProgress('field', [2]));
  await page.evaluate(() => window.__game?.seedFactStats({ 'sk:geo-midpoint': { box: 4 } }));
  const older = await snapshot(page);
  expect(older.wallet.coins).toBeGreaterThan(0);
  expect(stickerEarned(older, 'sk:geo-midpoint')).toBe(true);

  // The younger child starts from her own empty store, then earns her English day.
  await switchTo(page, press, GRADE1_NAME);
  await expectEnglishHomeOnly(page);
  const youngerFresh = await snapshot(page);
  expect(youngerFresh.wallet).toEqual({ coins: 0, eCoins: 0, xp: 0 });
  expect(youngerFresh.levelProgress.field).toBeUndefined();
  expect(youngerFresh.factStats['sk:geo-midpoint']).toBeUndefined();
  expect(stickerEarned(youngerFresh, 'sk:geo-midpoint')).toBe(false);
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
  const younger = await snapshot(page);
  expect(younger.wallet.eCoins).toBe(5);
  expect(younger.wallet.coins).toBe(10);

  // A reload asks who is playing again; each child still holds exactly their own.
  await page.reload();
  await waitForStoreBoot(page, { keepPicker: true, timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await pickProfile(page, GRADE1_NAME);
  await expectEnglishHomeOnly(page);
  const youngerAfter = await snapshot(page);
  expect(youngerAfter.wallet).toEqual(younger.wallet);
  expect(youngerAfter.levelProgress.island?.stars).toBe(1);
  expect(youngerAfter.levelProgress.field).toBeUndefined();
  expect(youngerAfter.factStats['sk:geo-midpoint']).toBeUndefined();
  expect(youngerAfter.daily?.dailyStreak).toBe(1);

  await switchTo(page, press, GRADE3_NAME);
  await expect(page.locator('#welcome')).toBeVisible();
  const olderAfter = await snapshot(page);
  expect(olderAfter.wallet).toEqual(older.wallet);
  expect(olderAfter.levelProgress.field?.stars).toBe(2);
  expect(olderAfter.levelProgress.island).toBeUndefined();
  expect(olderAfter.factStats['sk:en-trace-lower']).toBeUndefined();
  expect(stickerEarned(olderAfter, 'sk:geo-midpoint')).toBe(true);
  expect(olderAfter.daily).toBeUndefined();
  expect(errors).toEqual([]);
});
