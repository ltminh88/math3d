// English island Phase 2B: the appended Look stages play to the end —
// stage 9 (Starter words, 8 rounds), stage 13 (U1 word practice, 6 rounds) and
// stage 17 (block review 1, 10 rounds). Look stages are entered from the
// world map's replay list (there is no Look home page); the run itself is
// the shared English run, so the island test hook reads its answers and
// `window.__look` reports the result. Desktop only (Rule 15).
//
// The spec's step 5 named stages 9, 11 (reading), 15 (review) — that
// numbering assumed the blocks start at 9; with the 2-stage Starter block
// first, the equivalents are 9, 13, 17 (one of each kind).
import { type Page, test } from '@playwright/test';
import type { TraceGlyph } from '../../src/english/content/trace-glyphs-lower';
import { TRACE_GLYPHS_LOWER } from '../../src/english/content/trace-glyphs-lower';
import { TRACE_GLYPHS_UPPER } from '../../src/english/content/trace-glyphs-upper';
import { sampleTraceStroke } from '../../src/english/engine/trace-stroke-geometry';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';
import { answeredWorkbookKind } from './workbook-kind-answers';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

type IslandState = NonNullable<ReturnType<NonNullable<Window['__game']>['island']['state']>>;
type Expected = NonNullable<ReturnType<NonNullable<Window['__game']>['island']['currentAnswer']>>;
type LookState = NonNullable<ReturnType<NonNullable<Window['__look']>['state']>>;

const islandState = (page: Page) =>
  page.evaluate(() => window.__game?.island.state()) as Promise<IslandState | null>;
const islandAnswer = (page: Page) =>
  page.evaluate(() => window.__game?.island.currentAnswer()) as Promise<Expected | null>;
const lookState = (page: Page) =>
  page.evaluate(() => window.__look?.state()) as Promise<LookState | null>;

async function tapOrClick(locator: ReturnType<Page['locator']>, tap: boolean): Promise<void> {
  if (tap) await locator.tap();
  else await locator.click();
}

async function startPlaying(page: Page): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
}

/** Seeds 2 stars on every stage before `stage`, so it is the next stage. */
async function unlockUpTo(page: Page, stage: number): Promise<void> {
  await page.evaluate((n) => {
    window.__game?.seedStageProgress('look', Array(n - 1).fill(2));
  }, stage);
}

/** Enters a Look stage from the map replay list and waits for the run. */
async function enterStage(page: Page, tap: boolean, stage: number): Promise<void> {
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  if (tap) await page.locator('#open-map').tap();
  else await page.locator('#open-map').click();
  if (tap) await page.locator('[data-region="look"]').tap();
  else await page.locator('[data-region="look"]').click();
  const row = page.locator(`#map-detail .map-replay-stage[data-replay-stage="${stage}"]`);
  await expect(row).toBeEnabled();
  await tapOrClick(row, tap);
  await expect(page.locator('#world-map')).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(true);
  await expect(page.locator('.look-panel')).toBeVisible();
  await expect(page.locator('.english-run')).toBeVisible();
}

// Trace-letter helpers, same as tests/e2e/english-trace-letter.spec.ts: a
// block-review round can draw a trace item (the stage map is merged into the
// pool, R238 (A)), so the playthrough helper must answer it too (M272).
const glyphFor = (letter: string): TraceGlyph => {
  const glyph =
    letter === letter.toLowerCase() ? TRACE_GLYPHS_LOWER[letter] : TRACE_GLYPHS_UPPER[letter];
  if (!glyph) throw new Error(`no trace glyph for ${letter}`);
  return glyph;
};

/** Drags along one stroke's sampled points, densified so every fed point lands near the next checkpoint. */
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

/** Traces the whole letter on the pad with synthetic pointer drags. */
async function traceLetter(page: Page, letter: string): Promise<void> {
  const glyph = glyphFor(letter);
  expect(glyph.strokes.length).toBeGreaterThanOrEqual(1);
  for (let i = 0; i < glyph.strokes.length; i++) {
    await dragStroke(page, glyph.strokes[i]?.d as string);
    if (i + 1 < glyph.strokes.length) {
      // The next dot becomes current once the stroke completes.
      await expect(page.locator(`[data-trace-dot="${i + 1}"]`)).toBeEnabled();
    }
  }
  await expect(page.locator('.english-next')).toBeVisible();
}

// Answer helpers, same shapes as tests/e2e/english-1b-units-playthrough.spec.ts:
// the current item's answer comes from `window.__game.island.currentAnswer()`
// (the hook reads the live run, whichever book it belongs to).
async function answerRight(page: Page, tap: boolean): Promise<void> {
  if (await answeredWorkbookKind(page, (target) => tapOrClick(target, tap))) return;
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
  } else if (expected.kind === 'trace-letter') {
    await traceLetter(page, expected.letter);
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
    if (expected.kind !== 'order-words' && expected.kind !== 'same-initial-sound')
      throw new Error(`answer helper: unexpected kind ${(expected as { kind: string }).kind}`);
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
  rounds: number,
): Promise<void> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await startPlaying(page);
  await unlockUpTo(page, stage);
  await enterStage(page, tap, stage);
  await expect(page.locator('.look-panel')).toContainText(panelTitle);
  // The intro names the stage's true round count (8, 6 or 10 here, as digits —
  // the game's counts read as digits, like the done card's "Đúng 8/8 câu").
  await expect(page.locator('.look-guide p')).toContainText(`đủ ${rounds} câu`);

  for (;;) {
    const state = await islandState(page);
    if (!state || state.done) break;
    await answerRight(page, tap);
    await nextRound(page, tap);
  }
  await expect(page.locator('.look-done')).toBeVisible();
  await expect(page.locator('.look-done')).toContainText(`Đúng ${rounds}/${rounds} câu`);
  const result = await lookState(page);
  expect(result?.stage).toBe(stage);
  expect(result?.total).toBe(rounds);
  expect(result?.done).toBe(true);
  expect(result?.correctCount).toBe(rounds);
  expect(result?.stars).toBe(3);
  const back = page.locator('.look-back');
  if (tap) await back.tap();
  else await back.click();
  await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
  expect(errors).toEqual([]);
}

test('playing stage 9 to the end (Starter words, 8 rounds)', async ({ page }, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  await playStageToEnd(page, tap, 9, 'Chặng 9/52 · Starter Từ mới', 8);
});

test('playing stage 13 to the end (U1 word practice, 6 rounds)', async ({ page }, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  await playStageToEnd(page, tap, 13, 'Chặng 13/52 · U1 Luyện từ', 6);
});

test('playing stage 17 to the end (block review 1, 10 rounds)', async ({ page }, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  await playStageToEnd(page, tap, 17, 'Chặng 17/52 · Ôn tập 1', 10);
});
