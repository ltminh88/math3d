// English Phase 3B: the three new kinds play end to end — each one answered
// wrong once (gentle feedback shows, the round continues) and then right
// (gloss line + Next show). CEC stage 10 carries the two CEC kinds
// (same-initial-sound, listen-choose-sentence); Look 11 the Look sentence
// kind, Look 13 read-and-answer, Look 17 the Look initial-sound kind
// (a review stage, so trace-letter rounds appear too and are traced).
// Runs on all 4 projects in CI; locally run desktop only (rule 15).
import { type Page, test } from '@playwright/test';
import type { TraceGlyph } from '../../src/english/content/trace-glyphs-lower';
import { TRACE_GLYPHS_LOWER } from '../../src/english/content/trace-glyphs-lower';
import { TRACE_GLYPHS_UPPER } from '../../src/english/content/trace-glyphs-upper';
import { sampleTraceStroke } from '../../src/english/engine/trace-stroke-geometry';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';
import { answeredWorkbookKind } from './workbook-kind-answers';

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

/** Starts a CEC run directly through the test hook (no map walk). */
async function startCecStage(page: Page, stage: number): Promise<void> {
  await page.evaluate((s) => window.__game?.island.start(s), stage);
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

// Answer helpers, same shapes as tests/e2e/english-exercises.spec.ts (Phase 1B)
// and tests/e2e/island-panel-no-scroll.spec.ts (R255/R265): the current item's
// answer comes from `window.__game.island.currentAnswer()`.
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
  } else if (expected.kind === 'same-initial-sound') {
    for (const word of expected.words) {
      await tapOrClick(page.getByRole('button', { name: word, exact: true }), tap);
    }
    await tapOrClick(page.locator('.english-check'), tap);
  } else if (expected.kind === 'trace-letter') {
    await traceLetter(page, expected.letter);
    return;
  } else if (expected.kind === 'order-words') {
    for (const word of expected.words) {
      await tapOrClick(page.getByRole('button', { name: word, exact: true }), tap);
    }
    await tapOrClick(page.locator('.english-check'), tap);
  } else {
    throw new Error(`answer helper: unexpected kind ${(expected as { kind: string }).kind}`);
  }
  await expect(page.locator('.english-next')).toBeVisible();
}

/** One wrong attempt on the current round; returns false when the kind has no
 * single wrong tap (match-pairs, order-words, trace-letter). */
async function answerWrongOnce(page: Page, tap: boolean): Promise<boolean> {
  const expected = await islandAnswer(page);
  if (!expected) return false;
  if (
    expected.kind === 'listen-pick-picture' ||
    expected.kind === 'letter-pick' ||
    expected.kind === 'fill-pattern' ||
    expected.kind === 'listen-choose-sentence' ||
    expected.kind === 'read-and-answer'
  ) {
    const count = await page.locator('.english-choice-grid .english-choice').count();
    const wrong = expected.index === 0 ? 1 : 0;
    if (wrong >= count) return false;
    await tapOrClick(page.locator('.english-choice-grid .english-choice').nth(wrong), tap);
  } else if (expected.kind === 'same-initial-sound') {
    const answers = new Set(expected.words);
    const names = await page
      .locator('.english-choice-grid .english-choice')
      .evaluateAll((els) => els.map((el) => el.getAttribute('aria-label') ?? ''));
    const wrongWord = names.find((n) => n && !answers.has(n));
    if (!wrongWord) return false;
    await tapOrClick(page.getByRole('button', { name: wrongWord, exact: true }), tap);
    await tapOrClick(page.locator('.english-check'), tap);
    // The wrong pick stays selected: tap it again to clear it before the
    // right set goes in.
    await tapOrClick(page.getByRole('button', { name: wrongWord, exact: true }), tap);
  } else {
    return false;
  }
  await page.waitForTimeout(400);
  return true;
}

async function nextRound(page: Page, tap: boolean, round: number): Promise<void> {
  await tapOrClick(page.locator('.english-next'), tap);
  await expect(page.locator('.english-next')).toBeHidden();
  await expect.poll(() => islandRound(page)).toBe(round);
}

/** One round: wrong once (feedback shows) then right (gloss + Next show). */
async function playRound(page: Page, tap: boolean, seen: Set<string>): Promise<string> {
  const expected = await islandAnswer(page);
  if (!expected) throw new Error('no current answer');
  seen.add(expected.kind);
  if (await answerWrongOnce(page, tap)) {
    const feedback = await page.locator('.english-feedback').textContent();
    expect(
      feedback?.trim().length,
      `${expected.kind}: no feedback after a wrong answer`,
    ).toBeGreaterThan(0);
  }
  await answerRight(page, tap);
  // The gloss line shows the word = nghĩa lines — but only for word kinds:
  // a trace-letter round has no word glosses, so renderGloss keeps it hidden
  // (correct behaviour, not a bug).
  if (
    expected.kind === 'listen-pick-picture' ||
    expected.kind === 'match-pairs' ||
    expected.kind === 'listen-choose-sentence' ||
    expected.kind === 'read-and-answer' ||
    expected.kind === 'same-initial-sound'
  ) {
    await expect(page.locator('.english-gloss')).toBeVisible();
  }
  return expected.kind;
}

/** Plays one fresh entry of a stage until the target kinds are all covered
 * or the stage ends; returns whether the target was met. */
async function playAttempt(
  page: Page,
  tap: boolean,
  enter: () => Promise<void>,
  target: readonly string[],
  seen: Set<string>,
): Promise<boolean> {
  await startPlaying(page);
  await enter();
  const total = await islandTotal(page);
  for (let round = 1; round <= total; round += 1) {
    await playRound(page, tap, seen);
    if (target.every((k) => seen.has(k))) return true;
    if (round < total) await nextRound(page, tap, round + 1);
  }
  return target.every((k) => seen.has(k));
}

/** Up to 3 fresh entries of a stage (the plan is re-seeded per run) until
 * every target kind has been played wrong-then-right. */
async function playUntilKinds(
  page: Page,
  tap: boolean,
  enter: () => Promise<void>,
  target: readonly string[],
): Promise<Set<string>> {
  const seen = new Set<string>();
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    if (await playAttempt(page, tap, enter, target, seen)) return seen;
  }
  throw new Error(
    `kinds ${target.join(', ')} not all seen in 3 runs (saw ${[...seen].join(', ')})`,
  );
}

/** Hoàn thành vòng trace-letter bằng cách chạm, không kéo: bấm Gợi ý hai lần
 * (nấc 2 chạy demo), rồi chạm từng chấm theo thứ tự. Trên máy này demo
 * 900 ms có thể chạy chậm hơn nhiều so với thời gian thực, nên một lần chạm
 * có thể rơi vào lúc demo còn chạy (bị nuốt) hoặc nét vừa hoàn thành giữa
 * lúc kiểm tra và lúc chạm (chấm tắt) — vì vậy không chạm mù: chỉ chạm khi
 * chấm còn bật, chờ chấm tiếp theo 10 s, và giới hạn mỗi lần chạm 5 s để
 * lần chạm nào đua với nét vừa xong thì lỗi nhanh thay vì nuốt hết giờ. */
async function traceLetterByTaps(page: Page, tap: boolean): Promise<void> {
  await tapOrClick(page.locator('.english-hint'), tap);
  await tapOrClick(page.locator('.english-hint'), tap);
  await page.waitForTimeout(1500);
  const count = await page.locator('[data-trace-dot]').count();
  for (let i = 0; i < count; i++) {
    const last = i + 1 === count;
    let done = false;
    for (let attempt = 0; attempt < 3 && !done; attempt++) {
      // The previous tap may already have completed this stroke (slow demo):
      // the dot is disabled and the next one enabled — move on, do not tap.
      if (await page.locator(`[data-trace-dot="${i}"]`).isDisabled()) {
        done = true;
        break;
      }
      try {
        if (tap) await page.locator(`[data-trace-dot="${i}"]`).tap({ timeout: 5000 });
        else await page.locator(`[data-trace-dot="${i}"]`).click({ timeout: 5000 });
      } catch {
        // The tap raced a just-completed stroke (dot went disabled) — the
        // completion check below decides whether to move on or retry.
      }
      try {
        if (last) await expect(page.locator('.english-next')).toBeVisible({ timeout: 10000 });
        else {
          await expect(page.locator(`[data-trace-dot="${i + 1}"]`)).toBeEnabled({
            timeout: 10000,
          });
        }
        done = true;
      } catch {
        // Swallowed (demo still playing) — tap again if still current.
      }
    }
    expect(done).toBe(true);
  }
  await expect(page.locator('.english-next')).toBeVisible();
}

test('CEC stage 10: same-initial-sound + listen-choose-sentence, wrong then right', async ({
  page,
}, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const seen = await playUntilKinds(page, tap, () => startCecStage(page, 10), [
    'same-initial-sound',
    'listen-choose-sentence',
  ]);
  expect(seen.has('same-initial-sound')).toBe(true);
  expect(seen.has('listen-choose-sentence')).toBe(true);
  expect(errors).toEqual([]);
});

test('CEC stage 10: same-initial-sound hides the letter at tier 2 (R304 hearOnly)', async ({
  page,
}, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await startPlaying(page);
  // Seed the skill's Leitner box to 3 (tier 2): the next stage-10 entry
  // generates the initial-sound item hear-only. Playing a clean entry to
  // earn the box instead takes longer than the test timeout on this VM.
  await page.evaluate(() =>
    window.__game?.seedFactStats({ 'sk:en-initial-sound-match': { box: 3 } }),
  );
  // Up to 3 entries: the first same-initial-sound round must hide the
  // letter (hearOnly) while the "🔊 Nghe" button stays to play the key word.
  // `island.start` replaces the run container, so entries restart without
  // a world boot. Trace-letter rounds finish by taps (hint twice, then the
  // dots): dragging every stroke point can eat the test timeout on this VM.
  let checked = false;
  for (let attempt = 1; attempt <= 3 && !checked; attempt += 1) {
    await startCecStage(page, 10);
    const total = await islandTotal(page);
    for (let round = 1; round <= total; round += 1) {
      const expected = await islandAnswer(page);
      if (!expected) throw new Error('no current answer');
      if (expected.kind === 'trace-letter') {
        await traceLetterByTaps(page, tap);
      } else {
        if (expected.kind === 'same-initial-sound') {
          await expect(page.locator('.english-initial-sound-grid')).toBeVisible();
          await expect(page.locator('.english-sound-letter')).toHaveCount(0);
          await expect(page.locator('.english-listen')).toBeVisible();
          checked = true;
          // Đã kiểm xong — dừng ngay tại vòng này, không chơi nốt lượt:
          // mỗi thao tác trên máy này tốn nhiều giây nên chơi hết 8 vòng
          // sẽ chạm trần giờ của test (lần chạy 5 đã thấy).
          break;
        }
        await answerRight(page, tap);
      }
      if (round < total) await nextRound(page, tap, round + 1);
    }
  }
  expect(checked).toBe(true);
  expect(errors).toEqual([]);
});

test('Look 11: listen-choose-sentence, wrong then right', async ({ page }, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const seen = await playUntilKinds(page, tap, () => replayStage(page, tap, 'look', 11), [
    'listen-choose-sentence',
  ]);
  expect(seen.has('listen-choose-sentence')).toBe(true);
  expect(errors).toEqual([]);
});

test('Look 13: read-and-answer, wrong then right', async ({ page }, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const seen = await playUntilKinds(page, tap, () => replayStage(page, tap, 'look', 13), [
    'read-and-answer',
  ]);
  expect(seen.has('read-and-answer')).toBe(true);
  expect(errors).toEqual([]);
});

test('Look 17: same-initial-sound (review), wrong then right', async ({ page }, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const seen = await playUntilKinds(page, tap, () => replayStage(page, tap, 'look', 17), [
    'same-initial-sound',
  ]);
  expect(seen.has('same-initial-sound')).toBe(true);
  expect(errors).toEqual([]);
});
