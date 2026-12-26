// Small Android tablets and low laptop windows: the leave button, zoom group, guide, progress card
// and question panel of a maths level never lie on top of each other, never leave the screen, and
// the way out can be tapped. A small tablet is 1007 px wide and 473-601 px high, whichever bars the
// browser shows: up to 559 px it has the phone's side-by-side panel, from 560 px on the iPad's.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { STEP_CARD_LEVELS } from './phone-sideways-panel-faults';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'the frames are set by the test itself');
});

const LEVELS = ['field', 'forest', 'city', 'tower', ...STEP_CARD_LEVELS];
const FRAMES = [
  { width: 1007, height: 473 },
  { width: 1007, height: 521 },
  { width: 1007, height: 559 },
  { width: 1007, height: 560 },
  { width: 1007, height: 601 },
  { width: 1024, height: 600 },
  { width: 1280, height: 650 },
  { width: 1366, height: 605 },
  { width: 1440, height: 789 },
];

/** Every pair of cards that share more than a hairline, every card an edge of the screen cuts off,
 *  and whatever else takes a tap in the middle of the way out. */
const faults = (page: Page, level: string): Promise<string[]> =>
  page.evaluate((l) => {
    const names = ['.level-leave', '.level-zoom', `.${l}-guide`, `.${l}-speech`];
    names.push(`.${l}-progress`, `.${l}-panel`);
    const cards = names.flatMap((name) => {
      const card = document.querySelector(`.level-layer ${name}`);
      const box = card?.getBoundingClientRect();
      return card?.checkVisibility() && box && box.height > 0 ? [{ name, box }] : [];
    });
    const found: string[] = [];
    for (const [at, { name, box }] of cards.entries()) {
      if (box.left < 0 || box.top < 0 || box.right > innerWidth || box.bottom > innerHeight)
        found.push(`${name} leaves the screen`);
      for (const other of cards.slice(at + 1)) {
        const wide = Math.min(box.right, other.box.right) - Math.max(box.left, other.box.left);
        const high = Math.min(box.bottom, other.box.bottom) - Math.max(box.top, other.box.top);
        if (wide > 1 && high > 1)
          found.push(`${name} and ${other.name} share ${Math.round(wide)}x${Math.round(high)} px`);
      }
    }
    const out = document.querySelector('.level-leave') as HTMLElement;
    const { left, top, width, height } = out.getBoundingClientRect();
    const hit = document.elementFromPoint(left + width / 2, top + height / 2);
    if (!hit || !out.contains(hit)) found.push(`the way out is under ${hit?.className}`);
    return found;
  }, level);

test('no card of a level lies on another one or on the way out', async ({ page }) => {
  await startPlaying(page);
  await page.evaluate(
    (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
    LEVELS,
  );
  const wrong: string[] = [];
  for (const level of LEVELS) {
    await page.evaluate((l) => window.__game?.enterLevel(l as never), level);
    await expect(page.locator(`.${level}-panel`)).toBeVisible();
    for (const frame of FRAMES) {
      await page.setViewportSize(frame);
      await page.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
      );
      for (const fault of await faults(page, level))
        wrong.push(`${level} ${frame.width}x${frame.height}: ${fault}`);
    }
    await page.setViewportSize({ width: 1194, height: 834 });
    await page.locator('.level-leave').click();
    await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
  }
  expect(wrong).toEqual([]);
});
