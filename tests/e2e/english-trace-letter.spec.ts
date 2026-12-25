// English island Phase 3A: the trace-letter pad — a synthetic pointer drag
// completes a letter, tapping the numbered dots completes it too, and the
// page does not scroll during a drag. Local runs: desktop only (Rule 15);
// CI runs all four projects — the fast-drag and multi-stroke tests (R260)
// matter most on tablet-portrait/landscape, where the child really drags.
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

async function tapOrClick(
  locator: ReturnType<Page['locator']>,
  tap: boolean,
  timeout?: number,
): Promise<void> {
  if (tap) await locator.tap({ timeout });
  else await locator.click({ timeout });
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

// Answer helpers, same shapes as tests/e2e/english-1b-units-playthrough.spec.ts
// (Phase 1B-units): the current item's answer comes from
// `window.__game.island.currentAnswer()`.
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

/** Plays rounds until a trace round appears; null if the stage ends first. */
async function playUntilTrace(page: Page, tap: boolean, stage: number): Promise<string | null> {
  await openWelcome(page);
  await unlockUpTo(page, stage);
  await chooseEnglish(page, tap);
  await enterStage(page, tap, stage);
  for (let round = 0; round < 10; round++) {
    const state = await islandState(page);
    if (!state || state.done) return null;
    const expected = await islandAnswer(page);
    if (!expected) throw new Error('no current answer');
    if (expected.kind === 'trace-letter') {
      await expect(page.locator('.trace-pad')).toBeVisible();
      return expected.letter;
    }
    await answerRight(page, tap);
    await nextRound(page, tap);
  }
  return null;
}

/** Up to 3 runs of the stage (the plan is re-seeded per run) until a trace round shows. */
async function findTraceRound(page: Page, tap: boolean, stage: number): Promise<string> {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const letter = await playUntilTrace(page, tap, stage);
    if (letter) return letter;
  }
  throw new Error(`no trace round in 3 runs of stage ${stage}`);
}

const glyphFor = (letter: string): TraceGlyph => {
  const glyph =
    letter === letter.toLowerCase() ? TRACE_GLYPHS_LOWER[letter] : TRACE_GLYPHS_UPPER[letter];
  if (!glyph) throw new Error(`no trace glyph for ${letter}`);
  return glyph;
};

/** Drags along one stroke's sampled points, densified so every fed point lands near the next checkpoint. */
async function dragStroke(page: Page, d: string, fast = false): Promise<void> {
  // The pad can sit below the fold on a short viewport — bring it into view
  // before reading its box (the pad itself also scrolls into view on mount).
  await page.locator('.trace-pad').scrollIntoViewIfNeeded();
  const box = await page.locator('.trace-pad__svg').boundingBox();
  if (!box) throw new Error('no trace svg box');
  const pts = sampleTraceStroke(d);
  // A fast drag feeds only the raw checkpoints (~10 units apart, R246 (2)):
  // the checker's interpolation only subdivides gaps ≤ 8, so these points
  // are judged as they come — the pad must still complete the stroke.
  const dense: { x: number; y: number }[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i] as { x: number; y: number };
    const b = pts[i + 1] as { x: number; y: number };
    if (fast) {
      dense.push(a);
      continue;
    }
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
async function traceLetter(page: Page, letter: string, fast = false): Promise<void> {
  const glyph = glyphFor(letter);
  expect(glyph.strokes.length).toBeGreaterThanOrEqual(1);
  for (let i = 0; i < glyph.strokes.length; i++) {
    await dragStroke(page, glyph.strokes[i]?.d as string, fast);
    if (i + 1 < glyph.strokes.length) {
      // The next dot becomes current once the stroke completes.
      await expect(page.locator(`[data-trace-dot="${i + 1}"]`)).toBeEnabled();
    }
  }
  await expect(page.locator('.english-next')).toBeVisible();
}

/**
 * Presses Gợi ý twice (R246 (3)): rung 1 only encourages, rung 2 plays the
 * demo — and asking for it opens the tap path for this round.
 */
async function openTapsByHint(page: Page, tap: boolean): Promise<void> {
  const hint = page.locator('.english-hint');
  await tapOrClick(hint, tap);
  await tapOrClick(hint, tap);
  // The rung-2 demo runs 900 ms; tapping during it is ignored. The 1500 ms
  // wait covers it with slack — tapTraceLetter also retries a swallowed tap.
  await page.waitForTimeout(1500);
}

/** Completes the current trace round by tapping its dots in order. */
async function tapTraceLetter(page: Page, tap: boolean): Promise<void> {
  const count = await page.locator('[data-trace-dot]').count();
  expect(count).toBeGreaterThanOrEqual(1);
  for (let i = 0; i < count; i++) {
    // A tap that lands while the 900 ms demo still plays is ignored, so tap
    // again until the stroke completes. The tap is idempotent while the
    // stroke is open (a swallowed tap changes nothing), and once the stroke
    // is done its dot is disabled, so it is not tapped again. On a slow
    // machine the stroke can finish while the tap is still waiting for the dot
    // to hold still: the tap is bounded, or it would wait on the disabled dot
    // until the test times out.
    let completed = false;
    for (let attempt = 0; attempt < 3 && !completed; attempt++) {
      const dot = page.locator(`[data-trace-dot="${i}"]`);
      if (!(await dot.isDisabled())) await tapOrClick(dot, tap, 2000).catch(() => undefined);
      try {
        if (i + 1 < count) {
          await expect(page.locator(`[data-trace-dot="${i + 1}"]`)).toBeEnabled({
            timeout: 10_000,
          });
        } else {
          await expect(page.locator('.english-next')).toBeVisible({ timeout: 10_000 });
        }
        completed = true;
      } catch {
        // Swallowed (demo still playing) — tap again.
      }
    }
    expect(completed).toBe(true);
  }
  await expect(page.locator('.english-next')).toBeVisible();
}

test('a pointer drag traces the letter a at stage 10 and the page does not scroll', async ({
  page,
}, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const letter = await findTraceRound(page, tap, 10);
  expect(letter.toLowerCase()).toBe('a');
  const scrollBefore = await page.evaluate(() => window.scrollY);
  await traceLetter(page, letter);
  expect(await page.evaluate(() => window.scrollY)).toBe(scrollBefore);
  expect(errors).toEqual([]);
});

test('a pointer drag traces the multi-stroke letter k at stage 24', async ({ page }, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const letter = await findTraceRound(page, tap, 24);
  expect(letter.toLowerCase()).toBe('k');
  expect(glyphFor(letter).strokes.length).toBeGreaterThanOrEqual(2);
  await traceLetter(page, letter);
  expect(errors).toEqual([]);
});

test('a fast drag (sparse pointer samples) traces the multi-stroke letter k at stage 24', async ({
  page,
}, testInfo) => {
  // R260: on a tablet a child drags fast — the pad gets ~10 points per
  // stroke, not a dense stream. The stroke must still complete (R246 (2)).
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const letter = await findTraceRound(page, tap, 24);
  expect(letter.toLowerCase()).toBe('k');
  expect(glyphFor(letter).strokes.length).toBeGreaterThanOrEqual(2);
  await traceLetter(page, letter, true);
  expect(errors).toEqual([]);
});

test('a pointer drag traces the multi-stroke letter f at stage 17', async ({ page }, testInfo) => {
  // R260: f is the second multi-stroke letter (stem + crossbar) — the
  // second stroke must start at its own dot, like k.
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const letter = await findTraceRound(page, tap, 17);
  expect(letter.toLowerCase()).toBe('f');
  expect(glyphFor(letter).strokes.length).toBeGreaterThanOrEqual(2);
  await traceLetter(page, letter);
  expect(errors).toEqual([]);
});

test('tapping the numbered dots in order completes the letter at stage 10', async ({
  page,
}, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const letter = await findTraceRound(page, tap, 10);
  expect(letter.toLowerCase()).toBe('a');
  // R246 (3): tapping only opens after a hint — ask for it first.
  await openTapsByHint(page, tap);
  await tapTraceLetter(page, tap);
  expect(errors).toEqual([]);
});

test('tapping the dots does nothing until a miss or a hint opens it (stage 10)', async ({
  page,
}, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const letter = await findTraceRound(page, tap, 10);
  expect(letter.toLowerCase()).toBe('a');
  const glyph = glyphFor(letter);
  expect(glyph.strokes.length).toBeGreaterThanOrEqual(2);
  // A fresh round cannot be passed by tapping: the first dot tap does
  // nothing — no demo, no autofill, the next dot stays locked.
  await tapOrClick(page.locator('[data-trace-dot="0"]'), tap);
  await page.waitForTimeout(1000);
  await expect(page.locator('[data-trace-dot="1"]')).toBeDisabled();
  await expect(page.locator('.english-next')).toBeHidden();
  // Gợi ý twice opens the tap path (rung 1 encourages, rung 2 demos).
  await openTapsByHint(page, tap);
  const state = await islandState(page);
  expect(state?.hintRung ?? 0).toBeGreaterThanOrEqual(1);
  await tapTraceLetter(page, tap);
  expect(errors).toEqual([]);
});

test('a tap-completed trace round is recorded as hint-assisted: no Leitner box up (stage 10)', async ({
  page,
}, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const letter = await findTraceRound(page, tap, 10);
  expect(letter.toLowerCase()).toBe('a');
  const skillId = (await islandState(page))?.skillId;
  if (!skillId?.startsWith('en-trace-')) throw new Error('no trace skill');
  // Complete this round by tapping (hint-assisted), then play the rest of
  // the stage the same way: every later trace round is tap-completed too,
  // so the skill can never earn a clean first try in this run.
  await openTapsByHint(page, tap);
  await tapTraceLetter(page, tap);
  await nextRound(page, tap);
  for (;;) {
    const state = await islandState(page);
    if (!state || state.done) break;
    const expected = await islandAnswer(page);
    if (!expected) throw new Error('no current answer');
    if (expected.kind === 'trace-letter') {
      await openTapsByHint(page, tap);
      await tapTraceLetter(page, tap);
    } else {
      await answerRight(page, tap);
    }
    await nextRound(page, tap);
  }
  // The run goes through the real island shell, so its end is the done
  // card (the hook's .english-test-summary only exists on the bare-hook
  // path this spec does not use).
  await expect(page.locator('.island-done')).toBeVisible();
  await expect(page.locator('.island-done')).toContainText('Đúng 10/10 câu');
  // The run commits only when the level closes — leave through "Về cổng"
  // first, then the stats are there to read.
  await tapOrClick(page.locator('.island-done').getByRole('button', { name: 'Về cổng' }), tap);
  await expect(page.locator('.island-done')).toBeHidden();
  // The tap-completed skill was recorded (correct) but never promoted: a
  // demo-assisted finish is usedHint, so the box stays at 1.
  await expect
    .poll(
      async () => {
        const stats = await page.evaluate(() => window.__game?.snapshot()?.factStats ?? {});
        const s = stats[`sk:${skillId}`];
        return s ? { attempts: s.attempts, box: s.box } : null;
      },
      { timeout: 30000 },
    )
    .toEqual({ attempts: expect.any(Number), box: 1 });
  expect(errors).toEqual([]);
});
