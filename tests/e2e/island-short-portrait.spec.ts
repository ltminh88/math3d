// Short portrait phones below the island band height: there is no band,
// so the panel covers the islet from top: 140 for the whole run. The
// covered frame at 780 (~628 px) is taller than the ~575 px band frame
// measured at 412x839, so height alone is not the risk here; what this
// spec adds is the top: 140 geometry itself and the narrow 360 width,
// neither measured by the band specs. Every stage 1 round must fit
// without inner scrolling, asking and answered, at 412x780 and 360x780.
import { type Page, test } from '@playwright/test';
import {
  answerRight,
  enterIsland,
  islandAnswer,
  nextRound,
  startPlaying,
} from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

async function expectFits(page: Page, label: string): Promise<void> {
  const measured = await page.evaluate(() => {
    const read = (el: Element | null) =>
      el
        ? {
            scroll: el.scrollHeight,
            client: el.clientHeight,
            top: Math.round(el.getBoundingClientRect().top),
          }
        : null;
    return {
      panel: read(document.querySelector('.island-panel')),
      run: read(document.querySelector('.english-run')),
    };
  });
  if (!measured.panel || !measured.run) throw new Error(`${label}: panel or run missing`);
  // No band at this height: the panel holds its covered top edge.
  expect(measured.panel.top, `${label}: panel top`).toBe(140);
  expect(
    measured.run.scroll,
    `${label}: run scrollHeight ${measured.run.scroll} > clientHeight ${measured.run.client}`,
  ).toBeLessThanOrEqual(measured.run.client + 1);
}

for (const frame of [
  { width: 412, height: 780 },
  { width: 360, height: 780 },
]) {
  test(`island stage 1 fits whole at ${frame.width}x${frame.height} with no band`, async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile-pixel', 'phone portrait frames');
    const tap = !!testInfo.project.use.hasTouch;
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.setViewportSize(frame);
    await startPlaying(page);
    await enterIsland(page, tap);
    await expect(page.locator('.island-panel')).toHaveClass(/english-panel--asking/);
    const seen = new Set<string>();
    for (let round = 1; round <= 8; round += 1) {
      const expected = await islandAnswer(page);
      if (!expected) throw new Error('no current answer');
      seen.add(expected.kind);
      await expectFits(page, `${frame.width}x${frame.height} ${expected.kind} asking`);
      await answerRight(page, tap);
      await expectFits(page, `${frame.width}x${frame.height} ${expected.kind} answered`);
      if (round < 8) await nextRound(page, tap, round + 1);
    }
    expect(seen.size).toBeGreaterThanOrEqual(3);
    // match-pairs is the tallest stage 1 kind; without it the fit
    // above proves nothing about the round most likely to scroll.
    expect(seen.has('match-pairs')).toBe(true);
    expect(errors).toEqual([]);
  });
}
