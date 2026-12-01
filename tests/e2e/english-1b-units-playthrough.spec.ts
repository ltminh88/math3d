// English island Phase 1B-units: the appended stages play to the end —
// stage 9 (first CEC unit, A–D recog), stage 14 (E–H recog) and stage 49
// (the last A–Z review). Each has 10 rounds, and the intro names the true
// round count (R207: "Đủ 10 câu", not "Đủ tám câu"). Desktop only (Rule 15).
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

type IslandState = NonNullable<ReturnType<NonNullable<Window['__game']>['island']['state']>>;
type Expected = NonNullable<ReturnType<NonNullable<Window['__game']>['island']['currentAnswer']>>;

const islandState = (page: Page) =>
  page.evaluate(() => window.__game?.island.state()) as Promise<IslandState | null>;
const islandAnswer = (page: Page) =>
  page.evaluate(() => window.__game?.island.currentAnswer()) as Promise<Expected | null>;

async function openWelcome(page: Page): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await expect(page.locator('#welcome')).toBeVisible();
}

async function tapOrClick(locator: ReturnType<Page['locator']>, tap: boolean): Promise<void> {
  if (tap) await locator.tap();
  else await locator.click();
}

/** Chooses English on the welcome and waits for the home. */
async function chooseEnglish(page: Page, tap: boolean): Promise<void> {
  await tapOrClick(page.locator('#play-english'), tap);
  await expect(page.locator('#english-home')).toBeVisible();
  await expect(page.locator('#welcome')).toBeHidden();
}

/** Seeds 2 stars on every stage before `stage`, so it is the next stage. */
async function unlockUpTo(page: Page, stage: number): Promise<void> {
  await page.evaluate((n) => {
    window.__game?.seedStageProgress('island', Array(n - 1).fill(2));
  }, stage);
}

/** Enters an island stage from the home and waits for the run. */
async function enterStage(page: Page, tap: boolean, stage: number): Promise<void> {
  await tapOrClick(page.locator(`.english-home-card[data-stage="${stage}"]`), tap);
  await expect(page.locator('.island-panel')).toBeVisible();
  await expect(page.locator('.english-run')).toBeVisible();
  expect(await page.evaluate(() => window.__game?.levelRunning())).toBe(true);
}

// Answer helpers, same shapes as tests/e2e/english-mode.spec.ts (Phase 2): the
// current item's answer comes from `window.__game.island.currentAnswer()`.
async function answerRight(page: Page, tap: boolean): Promise<void> {
  const expected = await islandAnswer(page);
  if (!expected) throw new Error('no current answer');
  if (
    expected.kind === 'listen-pick-picture' ||
    expected.kind === 'letter-pick' ||
    expected.kind === 'fill-pattern'
  ) {
    await tapOrClick(page.locator('.english-choice-grid .english-choice').nth(expected.index), tap);
  } else if (expected.kind === 'match-pairs') {
    for (const pair of expected.pairs) {
      await tapOrClick(
        page
          .locator('.english-pair-column')
          .nth(0)
          .getByRole('button', { name: pair.word, exact: true }),
        tap,
      );
      await tapOrClick(
        page
          .locator('.english-pair-column')
          .nth(1)
          .getByRole('button', { name: pair.word, exact: true }),
        tap,
      );
    }
  } else {
    if (expected.kind !== 'order-words')
      throw new Error(`answer helper: unexpected kind ${expected.kind}`);
    for (const word of expected.words) {
      await tapOrClick(page.getByRole('button', { name: word, exact: true }), tap);
    }
    await tapOrClick(page.locator('.english-check'), tap);
  }
}

async function nextRound(page: Page, tap: boolean): Promise<void> {
  await tapOrClick(page.locator('.english-next'), tap);
  await expect(page.locator('.english-next')).toBeHidden();
}

/** Plays one stage to the end, answering every round right. */
async function playStageToEnd(
  page: Page,
  tap: boolean,
  stage: number,
  panelTitle: string,
): Promise<void> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await openWelcome(page);
  await unlockUpTo(page, stage);
  await chooseEnglish(page, tap);
  await enterStage(page, tap, stage);
  await expect(page.locator('.island-panel')).toContainText(panelTitle);
  // R207: the intro names the stage's true round count (10 here, as digits —
  // the game's counts read as digits, like the done card's "Đúng 10/10 câu").
  await expect(page.locator('.island-guide p')).toContainText('Đủ 10 câu');

  for (;;) {
    const state = await islandState(page);
    if (!state || state.done) break;
    await answerRight(page, tap);
    await nextRound(page, tap);
  }
  await expect(page.locator('.island-done')).toBeVisible();
  await expect(page.locator('.island-done')).toContainText('Đúng 10/10 câu');
  const back = page.locator('.island-back');
  if (tap) await back.tap();
  else await back.click();
  await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);

  // The host commits the run in the background after exit: the home re-renders when
  // the commit lands, so poll the card until the fresh star shows.
  await expect(page.locator('#english-home')).toBeVisible();
  await expect
    .poll(() =>
      page
        .locator(`.english-home-card[data-stage="${stage}"] .english-home-card-stars`)
        .textContent(),
    )
    .toBe('★★★');
  expect(errors).toEqual([]);
}

test('playing stage 9 to the end returns to the home with a star', async ({ page }, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  await playStageToEnd(page, tap, 9, 'Chặng 9/49 · Chữ A–D nhận biết');
  await expect(page.locator('.english-home-card[data-stage="10"]')).toBeEnabled();
  await expect(page.locator('.english-home-card[data-stage="10"]')).toHaveClass(/next/);
});

test('playing stage 14 to the end returns to the home with a star', async ({ page }, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  await playStageToEnd(page, tap, 14, 'Chặng 14/49 · Chữ E–H nhận biết');
});

test('playing stage 49 to the end returns to the home with a star', async ({ page }, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  await playStageToEnd(page, tap, 49, 'Chặng 49/49 · Chữ A–Z · Xếp chữ 2');
});
