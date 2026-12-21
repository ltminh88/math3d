// The island done card must fit every screen whole: the panel and the card
// inside the frame, the back-to-gate button visible and tappable without
// scrolling, at least 44 px tall, and no text under 13 px. Measured on the
// phone sizes the layout audit covers plus the iPads, by resizing the
// viewport once the card is showing (the panel layout is pure CSS, so a
// resize re-lays it out exactly as a fresh entry at that size would).
import { type Page, test } from '@playwright/test';
import {
  answerRight,
  enterIsland,
  nextRound,
  startPlaying,
  tapOrClick,
} from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const SIZES = [
  { width: 375, height: 667 },
  { width: 390, height: 664 },
  { width: 360, height: 740 },
  { width: 740, height: 360 },
  { width: 412, height: 839 },
  { width: 834, height: 1194 },
  { width: 1194, height: 834 },
  { width: 768, height: 1024 },
] as const;

interface DoneMeasure {
  panel: { top: number; bottom: number; left: number; right: number };
  card: { top: number; bottom: number; left: number; right: number };
  button: { top: number; bottom: number; left: number; right: number; height: number };
  minFont: number;
  innerWidth: number;
  innerHeight: number;
}

async function measureDone(page: Page): Promise<DoneMeasure> {
  return page.evaluate(() => {
    const rect = (sel: string) => {
      const el = document.querySelector(sel);
      if (!el) throw new Error(`${sel} missing`);
      const r = el.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, height: r.height };
    };
    const card = document.querySelector('.island-done');
    if (!card) throw new Error('.island-done missing');
    let minFont = Number.POSITIVE_INFINITY;
    for (const el of card.querySelectorAll('h2, p, button')) {
      if ((el.textContent ?? '').trim()) {
        minFont = Math.min(minFont, Number.parseFloat(getComputedStyle(el).fontSize));
      }
    }
    return {
      panel: rect('.island-panel'),
      card: rect('.island-done'),
      button: rect('.island-back'),
      minFont,
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
    };
  });
}

test('island done card fits whole, back button visible, on phones and iPads', async ({
  page,
}, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await startPlaying(page);
  await enterIsland(page, tap);
  for (let round = 1; round <= 8; round += 1) {
    await answerRight(page, tap);
    if (round < 8) await nextRound(page, tap, round + 1);
  }
  await tapOrClick(page.locator('.english-next'), tap);
  await expect(page.locator('.island-done')).toBeVisible();
  await expect(page.locator('.island-back')).toBeVisible();
  // Let the pop animation settle so rects are the resting layout.
  await page.waitForTimeout(700);

  const violations: string[] = [];
  for (const size of SIZES) {
    await page.setViewportSize(size);
    await page.waitForTimeout(150);
    const m = await measureDone(page);
    const label = `${size.width}x${size.height}`;
    for (const [name, r] of [
      ['panel', m.panel],
      ['card', m.card],
      ['button', m.button],
    ] as const) {
      if (r.top < -1) violations.push(`${label} ${name} top ${r.top.toFixed(1)} < 0`);
      if (r.left < -1) violations.push(`${label} ${name} left ${r.left.toFixed(1)} < 0`);
      if (r.bottom > m.innerHeight + 1)
        violations.push(
          `${label} ${name} bottom ${r.bottom.toFixed(1)} > ${m.innerHeight} (overflow ${(r.bottom - m.innerHeight).toFixed(1)}px)`,
        );
      if (r.right > m.innerWidth + 1)
        violations.push(`${label} ${name} right ${r.right.toFixed(1)} > ${m.innerWidth}`);
    }
    if (m.button.height < 44)
      violations.push(`${label} button height ${m.button.height.toFixed(1)} < 44`);
    if (m.minFont < 13) violations.push(`${label} min font ${m.minFont}px < 13px`);
  }
  expect(violations, violations.join('\n')).toEqual([]);
  expect(errors).toEqual([]);
});
