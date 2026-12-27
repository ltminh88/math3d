// English island Phase 1B-units: the appended stages play to the end —
// stage 9 (first CEC unit, A–D recog), stage 14 (E–H recog) and stage 49
// (the last A–Z review). Each has 10 rounds, and the intro names the true
// round count (R207: "Đủ 10 câu", not "Đủ tám câu"). Desktop only (Rule 15).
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

// Trace-letter helpers, same as tests/e2e/english-trace-letter.spec.ts: a
// review round can draw a trace item (the stage map is merged into the pool,
// R238 (A)), so the playthrough helper must answer it too (M272). The 1b
// spec's stages 14/49 review earlier single-letter stages, whose trace
// skills enter the review pool — and the R246 (5) planner change reshuffles
// the draws, so a trace round can newly appear there.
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

// Answer helpers, same shapes as tests/e2e/english-mode.spec.ts (Phase 2): the
// current item's answer comes from `window.__game.island.currentAnswer()`.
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
  await expect(page.locator('.island-guide__text')).toContainText('Đủ 10 câu');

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
