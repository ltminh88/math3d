// "4 + 3 = ?" is all there is to read on the card, so it is written larger than a sentence. The
// longest comparison still has to stand in one line beside the loudspeaker: broken in two, a child
// of six reads two questions.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { giveTheDeviceAVoice } from './spoken-questions';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'the sizes are set in the test');
});

const SCREENS = [
  [1194, 834],
  [834, 1194],
  [1024, 694],
  [1007, 601],
  [795, 834],
] as const;

test('a sum is large and in one line on tablets', async ({ page }) => {
  test.setTimeout(SLOW_TEST_MS);
  await page.addInitScript(() => Object.assign(globalThis, { __MATH1_READY__: true }));
  await giveTheDeviceAVoice(page); // Its loudspeaker takes room in the same line.
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  expect(await page.evaluate(() => window.__game?.enterHomeLevel('math1', 1))).toBe('entered');
  const story = page.locator('.math1-panel .kit-step-card__story');
  await expect(story).toBeVisible();

  /** The size of its letters and in how many lines they stand. */
  const seen = async (key: string) => {
    await page.evaluate((key) => {
      window.__math1?.show({
        skillId: 'g1-count-to-5',
        tier: 1,
        story: { key },
        steps: [{ kind: 'number', prompt: { key: '' }, answer: 7 }],
        hints: [[{ key: 'Nhìn.' }, { key: 'Đếm.' }]],
        work: [],
      });
    }, key);
    await expect(story).toHaveText(key);
    await expect(page.locator('.kit-question-speaker')).toBeVisible();
    return story.evaluate((words) => {
      const letters = document.createTreeWalker(words, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      const lines: DOMRect[] = [];
      while (letters.nextNode()) {
        range.selectNodeContents(letters.currentNode);
        lines.push(...[...range.getClientRects()].filter((line) => line.width > 1));
      }
      const size = Number.parseFloat(getComputedStyle(words).fontSize);
      return { size, lines: new Set(lines.map((line) => Math.round(line.top))).size };
    });
  };

  for (const [width, height] of SCREENS) {
    await page.setViewportSize({ width, height });
    const where = `${width}x${height}`;
    const sentence = await seen('Có mấy quả táo?');
    const sum = await seen('10 − ? = 10');
    const comparison = await seen('10 − 2 … 10 − 1');
    expect(sum.lines, where).toBe(1);
    expect(comparison.lines, where).toBe(1);
    expect(sum.size, where).toBeGreaterThan(sentence.size * 1.3);
    expect(comparison.size, where).toBeGreaterThan(sentence.size);
  }
});
