// R255: the island/look question panel must fit every kind without scrolling
// inside the frame — the panel grows while a question is showing (nearly the
// full height, wider on desktop/iPad landscape) and the cards go compact, so
// on iPad portrait/landscape, phone and laptop each round fits one screen.
// The run itself is the scroll container (`.english-run` is absolute, inset 0
// inside the panel, overflow-y auto), so the assertion covers it as well as
// the panel. Touch targets stay >= 44 px. Runs on all 4 projects.
// R265 (3): Look 40 (order-words, fill-pattern) and a handwriting stage
// (Island 10) join the coverage; every round is measured while asking, after
// a wrong choice (grid kinds) and after the right answer (gloss + praise);
// every test asserts the kinds it covered (seen); the bank tiles are checked
// with the other buttons by expectTargets.
import { type Page, test } from '@playwright/test';
import {
  answerRight,
  answerWrongGrid,
  enterIsland,
  islandAnswer,
  islandTotal,
  nextRound,
  replayStage,
  startPlaying,
  tapOrClick,
} from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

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

/** Every visible button in the run is still a >= 44 px touch target —
// the order-words bank tiles are buttons too, so they are checked here. */
async function expectTargets(page: Page, kind: string): Promise<void> {
  const boxes = await page
    .locator('.english-run button:visible')
    .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().height)));
  expect(boxes.length, `${kind}: no buttons`).toBeGreaterThan(0);
  for (const h of boxes) expect(h, `${kind}: button ${h}px < 44px`).toBeGreaterThanOrEqual(44);
}

/** One round, measured in every state: asking, after a wrong choice (grid
 * kinds only — the feedback line is reserved, so a wrong tap adds no layout)
 * and after the right answer (gloss line + praise sentence are showing). */
async function playRound(
  page: Page,
  tap: boolean,
  panel: string,
  seen: Set<string>,
): Promise<string> {
  const expected = await islandAnswer(page);
  if (!expected) throw new Error('no current answer');
  seen.add(expected.kind);
  await expectNoInnerScroll(page, panel, `${expected.kind} asking`);
  await expectTargets(page, `${expected.kind} asking`);
  const wronged = await answerWrongGrid(page, tap);
  if (wronged) {
    await expectNoInnerScroll(page, panel, `${expected.kind} after-wrong`);
    await expectTargets(page, `${expected.kind} after-wrong`);
  }
  await answerRight(page, tap);
  await expectNoInnerScroll(page, panel, `${expected.kind} after-right`);
  await expectTargets(page, `${expected.kind} after-right`);
  return expected.kind;
}

/** Plays one fresh entry of a stage until the target kinds are all seen or
 * the stage ends; returns whether the target was met. */
async function playAttempt(
  page: Page,
  tap: boolean,
  region: 'island' | 'look',
  stage: number,
  target: readonly string[],
  seen: Set<string>,
): Promise<boolean> {
  await startPlaying(page);
  await replayStage(page, tap, region, stage);
  const panel = `.${region}-panel`;
  await expect(page.locator(panel)).toHaveClass(/english-panel--asking/);
  const total = await islandTotal(page);
  for (let round = 1; round <= total; round += 1) {
    await playRound(page, tap, panel, seen);
    if (target.every((k) => seen.has(k))) return true;
    if (round < total) await nextRound(page, tap, round + 1);
  }
  return target.every((k) => seen.has(k));
}

/** Up to 3 fresh entries of a stage (the plan is re-seeded per run) until
 * every target kind has been measured — same pattern as the trace spec. */
async function playUntilKinds(
  page: Page,
  tap: boolean,
  region: 'island' | 'look',
  stage: number,
  target: readonly string[],
): Promise<Set<string>> {
  const seen = new Set<string>();
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    if (await playAttempt(page, tap, region, stage, target, seen)) return seen;
  }
  throw new Error(
    `${region} stage ${stage}: kinds ${target.join(', ')} not all seen in 3 runs (saw ${[...seen].join(', ')})`,
  );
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
    await playRound(page, tap, '.island-panel', seen);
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
  // Stage 13 is a words stage: its kinds are exactly listen-pick-picture
  // and match-pairs (kindsForSkill of en-look-u1-words).
  const seen = await playUntilKinds(page, tap, 'look', 13, ['listen-pick-picture', 'match-pairs']);
  expect(seen.has('listen-pick-picture')).toBe(true);
  expect(seen.has('match-pairs')).toBe(true);
  expect(errors).toEqual([]);
});

test('look stage 40: order-words and fill-pattern fit without inner scrolling', async ({
  page,
}, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  // Stage 40 is a pattern stage: its kinds are exactly order-words and
  // fill-pattern (kindsForSkill of the -pattern skill).
  const seen = await playUntilKinds(page, tap, 'look', 40, ['order-words', 'fill-pattern']);
  expect(seen.has('order-words')).toBe(true);
  expect(seen.has('fill-pattern')).toBe(true);
  expect(errors).toEqual([]);
});

test('island stage 10: the handwriting round fits without inner scrolling', async ({
  page,
}, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const seen = await playUntilKinds(page, tap, 'island', 10, ['trace-letter']);
  expect(seen.has('trace-letter')).toBe(true);
  expect(errors).toEqual([]);
});
