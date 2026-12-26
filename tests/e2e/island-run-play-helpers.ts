// Island/look run play helpers shared by the no-scroll specs: enter a stage,
// answer the current item right or wrong (tap on touch projects), go to the next round.
// Same answer shapes as tests/e2e/island-level.spec.ts; the trace drag is the
// densified stroke of english-trace-letter.spec.ts.
import type { Page } from '@playwright/test';
import type { TraceGlyph } from '../../src/english/content/trace-glyphs-lower';
import { TRACE_GLYPHS_LOWER } from '../../src/english/content/trace-glyphs-lower';
import { TRACE_GLYPHS_UPPER } from '../../src/english/content/trace-glyphs-upper';
import { sampleTraceStroke } from '../../src/english/engine/trace-stroke-geometry';
import { expect, waitForStoreBoot } from './legacy-live-save-fixtures';
import { answeredWorkbookKind } from './workbook-kind-answers';

type Expected = NonNullable<ReturnType<NonNullable<Window['__game']>['island']['currentAnswer']>>;

export const islandAnswer = (page: Page) =>
  page.evaluate(() => window.__game?.island.currentAnswer()) as Promise<Expected | null>;
export const islandRound = (page: Page) =>
  page.evaluate(() => window.__game?.island.state()?.round ?? 0);
export const islandTotal = (page: Page) =>
  page.evaluate(() => window.__game?.island.state()?.total ?? 0);

export async function startPlaying(page: Page): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
}

export async function tapOrClick(
  locator: ReturnType<Page['locator']>,
  tap: boolean,
): Promise<void> {
  if (tap) await locator.tap();
  else await locator.click();
}

/** Enters the island through its gate (bridge already built) and waits for the run. */
export async function enterIsland(page: Page, tap: boolean): Promise<void> {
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
export async function replayStage(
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

export async function answerRight(page: Page, tap: boolean): Promise<void> {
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
export async function answerWrongGrid(page: Page, tap: boolean): Promise<boolean> {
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

export async function nextRound(page: Page, tap: boolean, round: number): Promise<void> {
  await tapOrClick(page.locator('.english-next'), tap);
  await expect(page.locator('.english-next')).toBeHidden();
  await expect.poll(() => islandRound(page)).toBe(round);
}
