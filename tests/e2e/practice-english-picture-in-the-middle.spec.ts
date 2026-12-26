// An English question of the practice box reads from top to bottom in the middle of the box: the
// instruction, the picture of the word, the sentence, the answers. The picture stood at the left
// edge instead, away from the words it belongs to.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { openPracticeWithEnglish, walkEnglishQuestions } from './practice-english-questions';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the frames are set by the test itself');
});

/** For each picture above a question: how far its middle lies from the middle of its line. */
interface Pictures {
  aside: number[];
}

/** Runs in the page, without anything from outside, so it can be sent there as source. */
function picturesInPage(): Pictures {
  const lines = [...document.querySelectorAll('#dialog-content .english-prompt--picture')];
  return {
    aside: lines
      .filter((line) => line.checkVisibility())
      .map((line) => {
        const room = line.getBoundingClientRect();
        const picture = (line.firstElementChild as Element).getBoundingClientRect();
        return Math.round((picture.left + picture.right - room.left - room.right) / 2);
      }),
  };
}

for (const [width, height] of [
  [1194, 834],
  [1280, 720],
  [412, 839],
  [844, 390],
] as const)
  test(`the picture of an English question stands in the middle at ${width}x${height}`, async ({
    page,
  }) => {
    await openPracticeWithEnglish(page);
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(300);
    const looks = await walkEnglishQuestions<Pictures>(page, picturesInPage.toString());
    const shown = looks.filter((look) => look.aside.length > 0);
    const kinds = [...new Set(shown.map((look) => look.name.split(' ')[0]))].sort();
    expect(kinds, 'forms with a picture of their own').toEqual(['fill-pattern', 'letter-pick']);
    const aside = shown.filter((look) => look.aside.some((px) => Math.abs(px) > 2));
    expect(
      aside.slice(0, 5).map((look) => `${look.name}: ${look.aside} px`),
      `${aside.length} of ${shown.length} pictures`,
    ).toEqual([]);
  });
