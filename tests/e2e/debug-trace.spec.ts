// TEMPORARY debug spec v3 — do not commit. Real mouse drag of stroke 0 with
// event counts + rect before/after scrollIntoViewIfNeeded.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';
import { TRACE_GLYPHS_UPPER } from '../../src/english/content/trace-glyphs-upper';
import { TRACE_GLYPHS_LOWER } from '../../src/english/content/trace-glyphs-lower';
import { sampleTraceStroke } from '../../src/english/engine/trace-letter-check';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

type IslandState = NonNullable<ReturnType<NonNullable<Window['__game']>['island']['state']>>;
type Expected = NonNullable<ReturnType<NonNullable<Window['__game']>['island']['currentAnswer']>>;

const islandState = (page: Page) =>
  page.evaluate(() => window.__game?.island.state()) as Promise<IslandState | null>;
const islandAnswer = (page: Page) =>
  page.evaluate(() => window.__game?.island.currentAnswer()) as Promise<Expected | null>;

async function answerRight(page: Page): Promise<void> {
  const expected = await islandAnswer(page);
  if (!expected) throw new Error('no current answer');
  if (
    expected.kind === 'listen-pick-picture' ||
    expected.kind === 'letter-pick' ||
    expected.kind === 'fill-pattern'
  ) {
    await page.locator('.english-choice-grid .english-choice').nth(expected.index).click();
  } else if (expected.kind === 'match-pairs') {
    for (const pair of expected.pairs) {
      await page
        .locator('.english-pair-column')
        .nth(0)
        .getByRole('button', { name: pair.word, exact: true })
        .click();
      await page
        .locator('.english-pair-column')
        .nth(1)
        .getByRole('button', { name: pair.word, exact: true })
        .click();
    }
  } else if (expected.kind === 'order-words') {
    for (const word of expected.words) {
      await page.getByRole('button', { name: word, exact: true }).click();
    }
    await page.locator('.english-check').click();
  } else {
    throw new Error(`cannot answer kind ${expected.kind}`);
  }
}

test('debug trace pad v3 drag', async ({ page }) => {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.evaluate(() => {
    window.__game?.seedStageProgress('island', Array(9).fill(2));
  });
  await page.locator('#play-english').click();
  await expect(page.locator('#english-home')).toBeVisible();
  await page.locator('.english-home-card[data-stage="10"]').click();
  await expect(page.locator('.english-run')).toBeVisible();

  let letter: string | null = null;
  for (let round = 0; round < 10; round++) {
    const state = await islandState(page);
    if (!state || state.done) break;
    const expected = await islandAnswer(page);
    if (!expected) throw new Error('no current answer');
    if (expected.kind === 'trace-letter') {
      letter = expected.letter;
      break;
    }
    await answerRight(page);
    await page.locator('.english-next').click();
    await expect(page.locator('.english-next')).toBeHidden();
  }
  console.log('TRACE LETTER:', letter);
  expect(letter).not.toBeNull();
  await expect(page.locator('.trace-pad')).toBeVisible();

  const rect = () =>
    page.evaluate(() => {
      const r = document.querySelector('.trace-pad')?.getBoundingClientRect();
      return r ? { x: r.x, y: r.y, w: r.width, h: r.height, sy: scrollY, vw: innerWidth } : null;
    });
  console.log('RECT BEFORE SCROLL:', JSON.stringify(await rect()));
  await page.locator('.trace-pad').scrollIntoViewIfNeeded();
  console.log('RECT AFTER SCROLL:', JSON.stringify(await rect()));

  await page.evaluate(() => {
    const pad = document.querySelector('.trace-pad') as HTMLElement;
    const counts = { down: 0, move: 0, up: 0, cancel: 0 };
    (window as unknown as { __counts: typeof counts }).__counts = counts;
    for (const [type, key] of [
      ['pointerdown', 'down'],
      ['pointermove', 'move'],
      ['pointerup', 'up'],
      ['pointercancel', 'cancel'],
    ] as const) {
      pad.addEventListener(type, () => counts[key]++, true);
    }
  });

  const glyph =
    (letter as string) === (letter as string).toLowerCase()
      ? TRACE_GLYPHS_LOWER[letter as string]
      : TRACE_GLYPHS_UPPER[letter as string];
  const d = glyph?.strokes[0]?.d as string;
  const box = await page.locator('.trace-pad__svg').boundingBox();
  console.log('SVG BOX:', JSON.stringify(box));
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
    x: (box as { x: number; width: number }).x + (p.x / 100) * (box as { width: number }).width,
    y: (box as { y: number; height: number }).y + (p.y / 100) * (box as { height: number }).height,
  });
  const first = toPage(dense[0] as { x: number; y: number });
  await page.mouse.move(first.x, first.y);
  await page.mouse.down();
  for (const p of dense.slice(1)) {
    const q = toPage(p);
    await page.mouse.move(q.x, q.y);
  }
  await page.mouse.up();
  await page.waitForTimeout(500);

  console.log(
    'AFTER DRAG:',
    JSON.stringify(
      await page.evaluate(() => {
        const counts = (window as unknown as { __counts: unknown }).__counts;
        const ink = document.querySelector('[data-trace-ink="0"]');
        const dot1 = document.querySelector('[data-trace-dot="1"]') as HTMLButtonElement | null;
        return {
          counts,
          inkLen: ink?.getAttribute('points')?.length ?? 0,
          dot1Disabled: dot1?.disabled ?? null,
        };
      }),
    ),
  );
});
