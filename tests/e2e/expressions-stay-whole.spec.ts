// A sum that fits on one line must not split across two: "(21 + 2) × 4 − 86"
// broken after "× 4" reads as a second sum, and "220 / mm" leaves the unit
// alone on the next line. Real items on the step card (the challenge round
// and the practice dialog share it), at the column widths those places give
// it, must keep every wrapped expression on one line unless the expression
// itself is wider than the column. The large-number and missing-digit
// skills guard the other cut: a grouped number ("4 345") or a missing-digit
// number ("2??7") must never be split by a span boundary, and every number
// on the card must sit whole on one line.
import { test } from '@playwright/test';
import { expect, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: 180_000 });

// Frame -> the step card's column there (practice dialog upright, the
// challenge dock sideways).
const FRAMES = [
  { width: 360, height: 640, column: 360 },
  { width: 667, height: 375, column: 387 },
  { width: 740, height: 360, column: 460 },
  { width: 1024, height: 768, column: 500 },
] as const;

const SKILLS = [
  'expr-order',
  'expr-brackets',
  'geo-midpoint',
  'meas-len-order',
  'meas-len-compare',
  'add-sub-1000-chain',
  'unknown-mul-div',
  'add-4digit',
  'add-missing-digit',
  'num-compare-10000',
  'meas-ml-calc',
] as const;

test('expressions stay whole on the step card', async ({ page }) => {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => window.__game !== undefined);
  for (const frame of FRAMES) {
    await page.setViewportSize(frame);
    const result = await page.evaluate(
      ({ skills, column }) => {
        const broken: string[] = [];
        let spans = 0;
        let numbers = 0;
        for (const skill of skills) {
          for (let seed = 1; seed <= 30; seed++) {
            try {
              window.__game?.mountStepCard(skill, seed, 3);
            } catch {
              continue;
            }
            const host = document.getElementById('test-step-card');
            if (host) {
              host.style.right = 'auto';
              host.style.width = `${column}px`;
            }
            const card = document.querySelector('.kit-step-card');
            if (!card) continue;
            for (const sel of [
              '.kit-step-card__story',
              '.kit-step__prompt',
              '.kit-step__statement',
            ]) {
              for (const el of card.querySelectorAll(sel)) {
                for (const span of el.querySelectorAll('.kit-expr')) {
                  spans++;
                  const range = document.createRange();
                  range.selectNodeContents(span);
                  const rects = [...range.getClientRects()].filter((r) => r.width > 0);
                  const tops = new Set(rects.map((r) => Math.round(r.top)));
                  const width = rects.reduce((a, r) => a + r.width, 0);
                  if (tops.size > 1 && width < el.clientWidth - 2)
                    broken.push(`${skill} seed ${seed} "${span.textContent}"`);
                  const before = span.previousSibling?.textContent?.at(-1) ?? '';
                  const after = span.nextSibling?.textContent?.at(0) ?? '';
                  if (/[\d?\u202F]/.test(before) || /[\d?\u202F]/.test(after))
                    broken.push(`${skill} seed ${seed} cut number at "${span.textContent}"`);
                }
                const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
                for (let node = walker.nextNode(); node; node = walker.nextNode()) {
                  const text = node.textContent ?? '';
                  for (const m of text.matchAll(/[\d?](?:[\d?]|[,\u202F](?=[\d?]))*/g)) {
                    numbers++;
                    const range = document.createRange();
                    range.setStart(node, m.index);
                    range.setEnd(node, m.index + m[0].length);
                    const tops = new Set(
                      [...range.getClientRects()]
                        .filter((r) => r.width > 0)
                        .map((r) => Math.round(r.top)),
                    );
                    if (tops.size > 1)
                      broken.push(`${skill} seed ${seed} number "${m[0]}" split over lines`);
                  }
                }
              }
            }
          }
        }
        return { spans, broken, numbers };
      },
      { skills: [...SKILLS], column: frame.column },
    );
    expect(result.spans, `${frame.width}x${frame.height} spans`).toBeGreaterThan(50);
    expect(result.numbers, `${frame.width}x${frame.height} numbers`).toBeGreaterThan(100);
    expect(result.broken, `${frame.width}x${frame.height}`).toEqual([]);
  }
});
