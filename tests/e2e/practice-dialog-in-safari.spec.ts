// The practice dialog in Safari's engine, the one the children's iPads use. Chrome follows some
// style rules that Safari does not, so a dialog can fit in every other spec and still scroll on
// an iPad: it once kept the layout of the first question for the whole lesson.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { questionStates } from './practice-question-states';
import { staleStyles } from './stale-styles';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.skip(({ browserName }) => browserName !== 'webkit', "Safari's engine only");

// Safari's own bars take about 75 px of the screen's height.
const FRAMES = [
  { width: 393, height: 659 },
  { width: 768, height: 950 },
  { width: 820, height: 1106 },
  { width: 1024, height: 694 },
  { width: 1080, height: 735 },
  { width: 1180, height: 746 },
  { width: 1194, height: 760 },
];

/** Fonts wrap a little differently from one system to the next. */
const ONE_LINE = 24;

async function openDialogOnce(page: Page): Promise<void> {
  await openAs(page, GRADE3_NAME);
  await page.evaluate(() => window.__game?.openPracticeItem('num-order-1000', 1, 1));
  await waitDialogSettled(page);
}

for (const asks of ['in words', 'with a picture'] as const)
  test(`every question ${asks} fits an iPad with Safari's bars showing`, async ({ page }) => {
    await openDialogOnce(page);
    const found: string[] = [];
    for (const frame of FRAMES) {
      await page.setViewportSize(frame);
      const states = await questionStates(page, asks);
      expect(states.length, 'states looked at').toBeGreaterThan(1000);
      const scrolling = states.filter((state) => Math.max(state.dialog, state.question) > ONE_LINE);
      for (const state of scrolling.slice(0, 2))
        found.push(
          `${frame.width}x${frame.height} ${state.name}: scrolls (${scrolling.length} states)`,
        );
    }
    expect(found).toEqual([]);
  });

test('the dialog keeps no style of an earlier question', async ({ page }) => {
  await openDialogOnce(page);
  const found: string[] = [];
  for (const frame of FRAMES) {
    await page.setViewportSize(frame);
    // A question in words, then one with a picture, then words again.
    for (const skill of ['num-order-1000', 'meas-area-count', 'wp-times-then-add']) {
      await page.evaluate((id) => window.__game?.openPracticeItem(id, 1, 1), skill);
      await page.locator('#dialog-content .daily-hint').click();
      for (const line of await staleStyles(page, '#dialog'))
        found.push(`${frame.width}x${frame.height} ${skill} ${line}`);
    }
  }
  expect(found).toEqual([]);
});
