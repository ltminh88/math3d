// A small Android tablet held sideways shows a page about 1007 px wide and, under the browser's own
// bars, 500 to 601 px high. Every English question of the practice box stands there whole: nothing
// has to be scrolled to answer it, nor to go on once it is answered.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { openPracticeWithEnglish, walkEnglishQuestions } from './practice-english-questions';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'the frames are set by the test itself');
});

interface Hidden {
  scrolls: number;
}

/** Runs in the page, without anything from outside, so it can be sent there as source. */
function hiddenInPage(): Hidden {
  const parts = ['#dialog', '#dialog-content', '#dialog-content .daily-steps'].map(
    (part) => document.querySelector(part) as HTMLElement,
  );
  return { scrolls: Math.max(...parts.map((part) => part.scrollHeight - part.clientHeight)) };
}

for (const height of [500, 521, 559, 601])
  test(`every English question fits the practice box at 1007x${height}`, async ({ page }) => {
    await openPracticeWithEnglish(page);
    await page.setViewportSize({ width: 1007, height });
    await page.waitForTimeout(300);
    const looks = await walkEnglishQuestions<Hidden>(page, hiddenInPage.toString());
    const faults = looks.filter((look) => look.scrolls > 1);
    expect(
      faults.slice(0, 10).map((look) => `${look.name}: ${look.scrolls} px`),
      `${faults.length} of ${looks.length} states`,
    ).toEqual([]);
  });
