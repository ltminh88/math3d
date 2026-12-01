// R255: the island/look question panel must fit every kind without scrolling
// inside the frame — the panel grows while a question is showing (nearly the
// full height, wider on desktop/iPad landscape) and the cards go compact, so
// on iPad portrait/landscape, phone and laptop each round fits one screen.
// The run itself is the scroll container (`.english-run` is absolute, inset 0
// inside the panel, overflow-y auto), so the assertion covers it as well as
// the panel. Touch targets stay >= 44 px. Runs on all 4 projects.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

type Expected = NonNullable<ReturnType<NonNullable<Window['__game']>['island']['currentAnswer']>>;

const islandAnswer = (page: Page) =>
  page.evaluate(() => window.__game?.island.currentAnswer()) as Promise<Expected | null>;
const islandRound = (page: Page) => page.evaluate(() => window.__game?.island.state()?.round ?? 0);

async function startPlaying(page: Page): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
}

async function tapOrClick(locator: ReturnType<Page['locator']>, tap: boolean): Promise<void> {
  if (tap) await locator.tap();
  else await locator.click();
}

/** Enters the island through its gate (bridge already built) and waits for the run. */
async function enterIsland(page: Page, tap: boolean): Promise<void> {
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.teleportToGate('island'));
  await expect(page.locator('#interact')).toContainText('Vào Cổng Đảo Tiếng Anh');
  const interact = page.locator('#interact');
  if (tap) await interact.tap();
  else await interact.click();
  await expect(page.locator('.island-panel')).toBeVisible();
  await expect(page.locator('.island-panel')).toContainText('Chặng 1/49 · Chữ A–D');
  await expect(page.locator('.english-run')).toBeVisible();
  await expect.poll(() => islandAnswer(page)).not.toBeNull();
}

/** Replays a Look stage from the map (all stages seeded done) and waits for the run. */
async function replayLookStage(page: Page, tap: boolean, stage: number): Promise<void> {
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.seedStageProgress('look', Array(52).fill(2)));
  if (tap) await page.locator('#open-map').tap();
  else await page.locator('#open-map').click();
  if (tap) await page.locator('[data-region="look"]').tap();
  else await page.locator('[data-region="look"]').click();
  const row = page.locator(`#map-detail .map-replay-stage[data-replay-stage="${stage}"]`);
  await tapOrClick(row, tap);
  await expect(page.locator('#world-map')).toBeHidden();
  await expect(page.locator('.look-panel')).toBeVisible();
  await expect(page.locator('.english-run')).toBeVisible();
  await expect.poll(() => islandAnswer(page)).not.toBeNull();
}

// Answer helpers, same shapes as tests/e2e/island-level.spec.ts (Phase 1B):
// the current item's answer comes from `window.__game.island.currentAnswer()`.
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
  await expect(page.locator('.english-next')).toBeVisible();
}

async function nextRound(page: Page, tap: boolean, round: number): Promise<void> {
  await tapOrClick(page.locator('.english-next'), tap);
  await expect(page.locator('.english-next')).toBeHidden();
  await expect.poll(() => islandRound(page)).toBe(round);
}

/** The frame must not scroll inside itself, on the panel or on the run. */
async function expectNoInnerScroll(page: Page, panel: string, kind: string): Promise<void> {
  const measured = await page.evaluate((sel) => {
    const read = (el: Element | null) =>
      el ? { scroll: el.scrollHeight, client: el.clientHeight } : null;
    return {
      panel: read(document.querySelector(sel)),
      run: read(document.querySelector('.english-run')),
    };
  }, panel);
  if (!measured.panel || !measured.run) throw new Error(`${kind}: panel or run missing`);
  expect(
    measured.panel.scroll,
    `${kind}: panel scrollHeight ${measured.panel.scroll} > clientHeight ${measured.panel.client}`,
  ).toBeLessThanOrEqual(measured.panel.client + 1);
  expect(
    measured.run.scroll,
    `${kind}: run scrollHeight ${measured.run.scroll} > clientHeight ${measured.run.client}`,
  ).toBeLessThanOrEqual(measured.run.client + 1);
}

/** Every visible button in the run is still a >= 44 px touch target. */
async function expectTargets(page: Page, kind: string): Promise<void> {
  const boxes = await page
    .locator('.english-run button:visible')
    .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().height)));
  expect(boxes.length, `${kind}: no buttons`).toBeGreaterThan(0);
  for (const h of boxes) expect(h, `${kind}: button ${h}px < 44px`).toBeGreaterThanOrEqual(44);
}

test('island stage 1: every round fits without inner scrolling, targets >= 44px', async ({
  page,
}, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await startPlaying(page);
  await enterIsland(page, tap);
  // While a question is showing the panel is in its asking state.
  await expect(page.locator('.island-panel')).toHaveClass(/english-panel--asking/);

  const seen = new Set<string>();
  for (let round = 1; round <= 8; round += 1) {
    const expected = await islandAnswer(page);
    if (!expected) throw new Error(`no current answer on round ${round}`);
    seen.add(expected.kind);
    await expectNoInnerScroll(page, '.island-panel', expected.kind);
    await expectTargets(page, expected.kind);
    await answerRight(page, tap);
    if (round < 8) await nextRound(page, tap, round + 1);
  }
  // The tall kinds all showed up in stage 1, so the no-scroll asserts above
  // covered them (pairs are the tallest widget on the island).
  expect(seen.has('match-pairs')).toBe(true);
  expect(seen.has('listen-pick-picture')).toBe(true);
  expect(seen.has('letter-pick')).toBe(true);

  // The run is done: the panel returns to its small side card. After the
  // last answer the run resolves once Next is tapped (same as the island
  // playthrough spec, which clicks Next after every answer).
  await tapOrClick(page.locator('.english-next'), tap);
  await expect(page.locator('.island-done')).toBeVisible();
  await expect(page.locator('.island-panel')).not.toHaveClass(/english-panel--asking/);
  const wide = await page.evaluate(() => window.innerWidth >= 1000);
  if (wide) {
    const box = await page.locator('.island-panel').boundingBox();
    expect(box?.width).toBeCloseTo(400, 0);
  }
  expect(errors).toEqual([]);
});

test('look stage 13: the look panel also fits without inner scrolling', async ({
  page,
}, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await startPlaying(page);
  await replayLookStage(page, tap, 13);
  await expect(page.locator('.look-panel')).toHaveClass(/english-panel--asking/);
  for (let round = 1; round <= 3; round += 1) {
    const expected = await islandAnswer(page);
    if (!expected) throw new Error(`no current answer on round ${round}`);
    await expectNoInnerScroll(page, '.look-panel', expected.kind);
    await expectTargets(page, expected.kind);
    await answerRight(page, tap);
    if (round < 3) await nextRound(page, tap, round + 1);
  }
  expect(errors).toEqual([]);
});
