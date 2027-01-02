// The sentence builder on a phone held sideways: the board must stand whole in the level's
// panel, with its check button in sight, instead of scrolling under the edge of the frame.
import { type Page, test } from '@playwright/test';
import type { EnglishBookId, EnglishScriptSlot } from '../../src/english/english-types';
import { enterLookLevel } from './english-run-in-level-panel';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the test sets its own window sizes');
});

const SLOT: EnglishScriptSlot = { skillId: 'en-lwb-sentence-builder', kind: 'sentence-builder' };
const ASKED = [
  ['look-ex', 10],
  ['look-ex', 30],
  ['look-ex', 31],
  ['look-ex', 32],
  ['look-ex', 56],
  ['look-wb', 6],
  ['look-wb', 12],
  ['look-wb', 18],
] as const;
const WINDOWS = [
  { width: 740, height: 360 },
  { width: 667, height: 375 },
  { width: 812, height: 375 },
] as const;

/** The question in the level's own panel, as the stage of the book asks it. */
async function askInTheLevel(page: Page, book: EnglishBookId, stage: number): Promise<void> {
  await page.evaluate(
    ([asked, askedBook, askedStage]) => {
      window.__game?.island.abort();
      window.__game?.island.startScript(askedBook, [asked], 1, askedStage);
      const layer = document.querySelector('.level-layer');
      const el = document.getElementById('english-test-run');
      if (!layer || !el) throw new Error('level layer or test run missing');
      for (const panel of layer.querySelectorAll('.look-panel')) if (panel !== el) panel.remove();
      el.className = 'look-panel glass english-panel--asking';
      el.style.cssText = 'z-index: 10000';
      layer.appendChild(el);
    },
    [SLOT, book, stage] as const,
  );
  await expect(page.locator('#english-test-run .english-widget')).toBeVisible();
}

/** How far the question's room scrolls down, in px. */
const scrollDown = (page: Page): Promise<number> =>
  page.evaluate(() => {
    const item = document.querySelector('#english-test-run .english-run__item');
    if (!item) throw new Error('no english-run__item');
    return item.scrollHeight - item.clientHeight;
  });

test('the sentence builder stands whole on a phone held sideways', async ({ page }, info) => {
  await enterLookLevel(page, presser(info), 15);
  const faults: string[] = [];
  for (const [book, stage] of ASKED) {
    await askInTheLevel(page, book, stage);
    for (const size of WINDOWS) {
      await page.setViewportSize(size);
      const down = await scrollDown(page);
      if (down > 1)
        faults.push(`${book} stage ${stage} ${size.width}x${size.height}: scrolls ${down} px`);
    }
  }
  expect(faults, faults.join('\n')).toEqual([]);
});
