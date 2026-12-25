// Extra book: its gate stands on the Look islet beside the workbook gate, its 57 stages open
// from LOOK progress (2 stars on the LOOK stage that closes the unit), the map lists them in
// 7 blocks, stage 1 plays its 10-round script to the end without a pack, and a grade-1 child
// cannot enter it. Answers come from `window.__game.island.currentAnswer()`; input goes only
// through `presser` (tap on touch projects).
import { type Locator, type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';
import { GRADE1_NAME, openAs, type Press, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const LOOK_AT_2_STARS = (stages: number) => Array.from({ length: stages }, () => 2);

type Expected = NonNullable<ReturnType<NonNullable<Window['__game']>['island']['currentAnswer']>>;

const answerOf = (page: Page) =>
  page.evaluate(() => window.__game?.island.currentAnswer()) as Promise<Expected | null>;
const runState = (page: Page) => page.evaluate(() => window.__game?.island.state() ?? null);
const extraBook = (page: Page) => page.evaluate(() => window.__lookEx?.state() ?? null);

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const bankTile = (page: Page, text: string): Locator =>
  page
    .locator('.english-bank .english-tile')
    .filter({ hasText: new RegExp(`^${escapeRegExp(text)}$`) })
    .first();

async function startPlaying(page: Page, press: Press): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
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
    default:
      throw new Error(`no answer helper for ${expected.kind}`);
  }
}

test('extra-book gate stands apart and asks for LOOK progress first', async ({ page }, info) => {
  const press = presser(info);
  await startPlaying(page, press);
  await expect(page.locator('#gate-look-ex-label small')).toHaveText(
    'Cổng đã mở · Qua chặng 10 của LOOK để mở',
  );
  await page.evaluate(() => window.__game?.teleportToGate('look-wb'));
  await expect(page.locator('#interact')).toContainText('Vào Cổng Vở bài tập LOOK');
  await page.evaluate(() => window.__game?.teleportToGate('look-ex'));
  const button = page.locator('#interact');
  await expect(button).toContainText('Vào Cổng Sách Extra LOOK');
  expect((await button.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  await expect(page.locator('#area-name')).toHaveText('Đảo Look');
  if (info.project.use.hasTouch) await button.tap();
  else await page.keyboard.press('e');
  await expect(page.locator('#toast')).toHaveText('Qua chặng 10 của LOOK để mở');
  expect(await page.evaluate(() => window.__game?.levelRunning())).toBe(false);
});

test('LOOK Unit 1 at 2★ opens extra stages 1–6, Unit 2 stages stay locked, stage 1 plays out', async ({
  page,
}, info) => {
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await startPlaying(page, press);
  await page.evaluate(
    (stars) => window.__game?.seedStageProgress('look', stars),
    LOOK_AT_2_STARS(13),
  );
  await expect(page.locator('#gate-look-ex-label small')).toHaveText('Cổng đã mở · Chặng 1/57');

  await press(page.locator('#open-map'));
  await press(page.locator('[data-region="look"]'));
  const exSwitch = page.locator('[data-map-level="look-ex"]');
  expect((await exSwitch.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  await press(exSwitch);
  await expect(exSwitch).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#map-detail .map-replay-stage')).toHaveCount(57);
  await expect(page.locator('#map-detail .map-stage-block')).toHaveCount(7);
  const row = (stage: number) =>
    page.locator(`#map-detail .map-replay-stage[data-replay-stage="${stage}"]`);
  for (let stage = 1; stage <= 6; stage++) await expect(row(stage)).toBeEnabled();
  await expect(row(7)).toBeDisabled();
  await expect(row(7).locator('small')).toHaveText('Qua chặng 16 của LOOK để mở');
  await expect(row(57)).toBeDisabled();
  await expect(row(57).locator('small')).toHaveText('Qua chặng 51 của LOOK để mở');

  await press(row(1));
  await expect(page.locator('#world-map')).toBeHidden();
  await expect(page.locator('.look-panel')).toContainText(
    'Sách Extra · Chặng 1/57 · Starter · 1&2',
  );
  await expect(page.locator('.english-widget')).toBeVisible();
  const kinds: string[] = [];
  const skillIds: (string | null)[] = [];
  for (let round = 1; round <= 10; round++) {
    await expect.poll(async () => (await runState(page))?.round).toBe(round);
    kinds.push((await runState(page))?.kind ?? '');
    skillIds.push((await runState(page))?.skillId ?? null);
    await answerRight(page, press);
    await expect(page.locator('.english-feedback')).toHaveText('Đúng rồi! Giỏi lắm.');
    await press(page.locator('.english-next'));
  }
  expect(kinds).toEqual([
    'order-words',
    'true-false',
    'order-words',
    'match-pairs',
    'match-pairs',
    'match-pairs',
    'match-pairs',
    'order-words',
    'true-false',
    'fill-pattern',
  ]);
  // Round 10 is a picture-fill slot played from its own fallback board without a pack;
  // the round still records under the slot skill, not the fallback board skill.
  expect(skillIds[9]).toBe('en-look-starter-pattern');
  await expect.poll(async () => (await extraBook(page))?.done).toBe(true);
  const result = await extraBook(page);
  expect(result?.stage).toBe(1);
  expect(result?.total).toBe(10);
  expect(result?.roundsPlayed).toBe(10);
  expect(result?.correctCount).toBe(10);
  expect(result?.stars).toBe(3);
  expect(errors).toEqual([]);
});

test('grade 1 cannot enter the extra book (blocked toast)', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  expect(await page.evaluate(() => window.__game?.enterLevel('look-ex'))).toBe('failed');
  expect(await page.evaluate(() => window.__game?.levelRunning())).toBe(false);
  await expect(page.locator('#toast')).toContainText('tiếng Anh');
  expect(errors).toEqual([]);
});

test('extra-book gate stands on free ground on the sand', async ({ page }, info) => {
  const press = presser(info);
  await startPlaying(page, press);
  const overlaps = await page.evaluate(() => {
    const obstacles = window.__parity?.obstacles ?? [];
    // Gate centre from LEVEL_GATES; the islet sand disc is centred (-12, -32) radius 4.
    const [gx, gz] = [-14.5, -31.4];
    const GATE_HALF_WIDTH = 1.6;
    const onSand = [
      [gx, gz],
      [gx - 1.3, gz],
      [gx + 1.3, gz],
      [gx, gz + 1.9],
    ].every(([x, z]) => Math.hypot((x as number) + 12, (z as number) + 32) < 4);
    const hit = obstacles.filter((o) => {
      const d = Math.hypot(o.x - gx, o.z - gz);
      const ownCircle = Math.abs(o.z - gz) < 1e-6 && d <= 1.31;
      return !ownCircle && d < o.radius + GATE_HALF_WIDTH;
    });
    return { onSand, hit };
  });
  expect(overlaps.onSand).toBe(true);
  expect(overlaps.hit).toEqual([]);
});
