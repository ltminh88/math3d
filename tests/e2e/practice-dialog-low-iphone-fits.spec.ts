// A small iPhone with Safari's bars showing leaves the practice dialog 553 px, some Android phones
// little more. The whole question still stands on one screen: picture, answers, remark and every
// hint, so a child never has to find out that the dialog scrolls.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { questionStates } from './practice-question-states';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'every frame is set by hand');
});

const FRAMES = [
  { width: 375, height: 553 },
  { width: 360, height: 560 },
];

/** Fonts wrap a little differently from one system to the next: a few long questions may give. */
const ONE_LINE = 24;
const FEW = 0.03;

for (const asks of ['with a picture', 'in words'] as const)
  test(`a question ${asks} fits a small iPhone with its bars`, async ({ page }) => {
    await openAs(page, GRADE3_NAME);
    await page.evaluate(() => window.__game?.openPracticeItem('num-order-1000', 1, 1));
    await waitDialogSettled(page);
    const found: string[] = [];
    for (const frame of FRAMES) {
      await page.setViewportSize(frame);
      const states = await questionStates(page, asks);
      expect(states.length, 'states looked at').toBeGreaterThan(1000);
      const at = `${frame.width}x${frame.height}`;
      const scrolling = states
        .filter((state) => state.dialog > 1)
        .sort((a, b) => b.dialog - a.dialog);
      const [worst] = scrolling;
      if (worst && worst.dialog > ONE_LINE)
        found.push(`${at} ${worst.name}: scrolls ${worst.dialog} px`);
      if (scrolling.length > states.length * FEW)
        found.push(`${at}: ${scrolling.length} of ${states.length} states scroll`);
      const covered = states.find((state) => state.underClose > 3);
      if (covered) found.push(`${at} ${covered.name}: the close button covers words`);
    }
    expect(found).toEqual([]);
  });
