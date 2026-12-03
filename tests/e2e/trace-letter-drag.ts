// Drags a trace letter along its strokes, the way a child does it on a first try (daily dialog).
import type { Page } from '@playwright/test';
import type { TraceGlyph } from '../../src/english/content/trace-glyphs-lower';
import { TRACE_GLYPHS_LOWER } from '../../src/english/content/trace-glyphs-lower';
import { TRACE_GLYPHS_UPPER } from '../../src/english/content/trace-glyphs-upper';
import { sampleTraceStroke } from '../../src/english/engine/trace-stroke-geometry';
import { expect } from './legacy-live-save-fixtures';

type Expected = NonNullable<ReturnType<NonNullable<Window['__game']>['island']['currentAnswer']>>;

export async function dragStroke(page: Page, d: string): Promise<void> {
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

/** Completes the daily dialog's trace letter by dragging each stroke along its path. Tapping
 * the dots cannot finish a fresh letter: the tap path opens only after a miss or a hint. */
export async function dragTraceLetter(page: Page): Promise<void> {
  await expect(page.locator('.trace-pad')).toBeVisible();
  const expected = (await page.evaluate(() =>
    window.__game?.island.currentAnswer(),
  )) as Expected | null;
  const letter = (expected as { letter: string } | null)?.letter;
  if (!letter) throw new Error('no trace letter on screen');
  const glyph: TraceGlyph | undefined =
    letter === letter.toLowerCase() ? TRACE_GLYPHS_LOWER[letter] : TRACE_GLYPHS_UPPER[letter];
  if (!glyph) throw new Error(`no trace glyph for ${letter}`);
  for (let i = 0; i < glyph.strokes.length; i++) {
    await dragStroke(page, glyph.strokes[i]?.d as string);
    if (i + 1 < glyph.strokes.length) {
      await expect(page.locator(`[data-trace-dot="${i + 1}"]`)).toBeEnabled({ timeout: 5000 });
    }
  }
  await expect(page.locator('.daily-next')).toBeVisible({ timeout: 5000 });
}

/** Records every reward pop as it is created: the pop lives 1.2 s, too short to poll for. */
export async function installPopLog(page: Page): Promise<void> {
  await page.evaluate(() => {
    const w = window as unknown as { __popLog: string[] };
    w.__popLog = [];
    new MutationObserver((muts) => {
      for (const m of muts) {
        for (const n of m.addedNodes) {
          if ((n as Element).classList?.contains('reward-pop'))
            w.__popLog.push((n as Element).textContent ?? '');
        }
      }
    }).observe(document.body, { childList: true, subtree: true });
  });
}

export const popLog = (page: Page): Promise<string[]> =>
  page.evaluate(() => (window as unknown as { __popLog?: string[] }).__popLog ?? []);
