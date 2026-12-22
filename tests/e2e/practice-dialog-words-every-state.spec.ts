// A question asked in words alone shows all of it in the practice dialog without scrolling,
// whatever the child has just done: answered wrong, opened every hint, finished. A phone held
// sideways scrolls its list of steps, so there only the dialog around the list stays still.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { questionStates } from './practice-question-states';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'every frame is set by hand');
});

const FRAMES = [
  { width: 360, height: 640 },
  { width: 360, height: 800 },
  { width: 375, height: 667 },
  { width: 390, height: 844 },
  { width: 740, height: 360 },
  // An iPad with Safari's own bars showing, then without them.
  { width: 768, height: 950 },
  { width: 834, height: 1194 },
  { width: 1024, height: 768 },
  { width: 1080, height: 735 },
  { width: 1080, height: 810 },
  { width: 1133, height: 744 },
  { width: 1194, height: 834 },
  { width: 1280, height: 720 },
];

/** Fonts wrap a little differently from one system to the next. */
const ONE_LINE = 24;

for (const lang of ['vi', 'en'] as const)
  test(`every question in words fits every frame, ${lang}`, async ({ page }) => {
    await page.addInitScript(
      (chosen) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: chosen })),
      lang,
    );
    await openAs(page, GRADE3_NAME);
    await page.evaluate(() => window.__game?.openPracticeItem('num-order-1000', 1, 1));
    await waitDialogSettled(page);
    const found: string[] = [];
    for (const frame of FRAMES) {
      await page.setViewportSize(frame);
      const states = await questionStates(page, 'in words');
      expect(states.length, 'states looked at').toBeGreaterThan(2000);
      const at = `${frame.width}x${frame.height}`;
      const scrolling = states
        .filter((state) => state.dialog > ONE_LINE)
        .sort((a, b) => b.dialog - a.dialog);
      const covered = states.filter((state) => state.underClose > 3);
      const apart = states.filter((state) => state.answerUnderTick > 8);
      for (const state of scrolling.slice(0, 2))
        found.push(`${at} ${state.name}: scrolls ${state.dialog} px (${scrolling.length} states)`);
      for (const state of covered.slice(0, 1))
        found.push(`${at} ${state.name}: the close button covers words (${covered.length} states)`);
      for (const state of apart.slice(0, 1))
        found.push(
          `${at} ${state.name}: a tick stands without its answer (${apart.length} states)`,
        );
    }
    expect(found).toEqual([]);
  });
