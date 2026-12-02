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
import type { TraceGlyph } from '../../src/english/content/trace-glyphs-lower';
import { TRACE_GLYPHS_LOWER } from '../../src/english/content/trace-glyphs-lower';
import { TRACE_GLYPHS_UPPER } from '../../src/english/content/trace-glyphs-upper';
import { sampleTraceStroke } from '../../src/english/engine/trace-stroke-geometry';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

type Expected = NonNullable<ReturnType<NonNullable<Window['__game']>['island']['currentAnswer']>>;

const islandAnswer = (page: Page) =>
  page.evaluate(() => window.__game?.island.currentAnswer()) as Promise<Expected | null>;
const islandRound = (page: Page) => page.evaluate(() => window.__game?.island.state()?.round ?? 0);
const islandTotal = (page: Page) => page.evaluate(() => window.__game?.island.state()?.total ?? 0);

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

/** Replays any stage from the map (all stages seeded done) and waits for the run. */
async function replayStage(
  page: Page,
  tap: boolean,
  region: 'island' | 'look',
  stage: number,
): Promise<void> {
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.seedStageProgress('look', Array(52).fill(2)));
  await page.evaluate(() => window.__game?.seedStageProgress('island', Array(49).fill(2)));
  if (tap) await page.locator('#open-map').tap();
  else await page.locator('#open-map').click();
  if (tap) await page.locator(`[data-region="${region}"]`).tap();
  else await page.locator(`[data-region="${region}"]`).click();
  const row = page.locator(`#map-detail .map-replay-stage[data-replay-stage="${stage}"]`);
  await tapOrClick(row, tap);
  await expect(page.locator('#world-map')).toBeHidden();
  await expect(page.locator(`.${region}-panel`)).toBeVisible();
  await expect(page.locator('.english-run')).toBeVisible();
  await expect.poll(() => islandAnswer(page)).not.toBeNull();
}

// Answer helpers, same shapes as tests/e2e/island-level.spec.ts (Phase 1B):
// the current item's answer comes from `window.__game.island.currentAnswer()`.
// The trace drag is the same densified stroke as english-trace-letter.spec.ts.
async function dragStroke(page: Page, d: string): Promise<void> {
  await page.locator('.trace-pad').scrollIntoViewIfNeeded();
  const box = await page.locator('.trace-pad__svg').boundingBox();
  if (!box) throw new Error('no trace svg box');
  const pts = sampleTraceStroke(d);
  const dense: { x: number; y: number }[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i] as { x: number; y: number };
    const b = pts[i + 1] as { x: number; y: number };
    for (let s = 0; s < 4; s++) {
      dense.push({ x: a.x + ((b.x - a.x) * s) / 4, y: a.y + ((b.y - a.y) * s) / 4 });
    }
  }
  dense.push(pts[pts.length - 1] as { x: number; y: number });
  const toPage = (p: { x: number; y: number }) => ({
    x: box.x + (p.x / 100) * box.width,
    y: box.y + (p.y / 100) * box.height,
  });
  const first = toPage(dense[0] as { x: number; y: number });
  await page.mouse.move(first.x, first.y);
  await page.mouse.down();
  for (const p of dense.slice(1)) {
    const q = toPage(p);
    await page.mouse.move(q.x, q.y);
  }
  await page.mouse.up();
}

async function traceLetter(page: Page, letter: string): Promise<void> {
  const glyph: TraceGlyph | undefined =
    letter === letter.toLowerCase() ? TRACE_GLYPHS_LOWER[letter] : TRACE_GLYPHS_UPPER[letter];
  if (!glyph) throw new Error(`no trace glyph for ${letter}`);
  for (let i = 0; i < glyph.strokes.length; i++) {
    await dragStroke(page, glyph.strokes[i]?.d as string);
    if (i + 1 < glyph.strokes.length) {
      await expect(page.locator(`[data-trace-dot="${i + 1}"]`)).toBeEnabled();
    }
  }
  await expect(page.locator('.english-next')).toBeVisible();
}

async function answerRight(page: Page, tap: boolean): Promise<void> {
  const expected = await islandAnswer(page);
  if (!expected) throw new Error('no current answer');
  if (
    expected.kind === 'listen-pick-picture' ||
    expected.kind === 'letter-pick' ||
    expected.kind === 'fill-pattern' ||
    expected.kind === 'listen-choose-sentence' ||
    expected.kind === 'read-and-answer'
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
  } else if (expected.kind === 'trace-letter') {
    await traceLetter(page, expected.letter);
    return;
  } else {
    if (expected.kind !== 'order-words' && expected.kind !== 'same-initial-sound')
      throw new Error(`answer helper: unexpected kind ${(expected as { kind: string }).kind}`);
    for (const word of expected.words) {
      await tapOrClick(page.getByRole('button', { name: word, exact: true }), tap);
    }
    await tapOrClick(page.locator('.english-check'), tap);
  }
  await expect(page.locator('.english-next')).toBeVisible();
}

/** Taps a wrong choice on a grid kind (wrong feedback shows, round continues). */
async function answerWrongGrid(page: Page, tap: boolean): Promise<boolean> {
  const expected = await islandAnswer(page);
  if (!expected) return false;
  if (
    expected.kind !== 'listen-pick-picture' &&
    expected.kind !== 'letter-pick' &&
    expected.kind !== 'fill-pattern' &&
    expected.kind !== 'listen-choose-sentence' &&
    expected.kind !== 'read-and-answer'
  )
    return false;
  const count = await page.locator('.english-choice-grid .english-choice').count();
  const wrong = expected.index === 0 ? 1 : 0;
  if (wrong >= count) return false;
  await tapOrClick(page.locator('.english-choice-grid .english-choice').nth(wrong), tap);
  await page.waitForTimeout(400);
  return true;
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
