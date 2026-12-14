// The narrowest phone landscapes (568×320, 600×360) leave the asking panel only
// ~230-280 px wide. Once a round is answered the footer holds both the hint and the
// next button (~190 px), so feedback placed beside the footer got a column a few
// letters wide: the praise or "tries are used up" line wrapped one word per line and
// the hint button sat on top of the words. The feedback must stay within three lines,
// clear of every footer button, after a wrong answer, after a right answer and after
// the answer is revealed — at these sizes and at a wider landscape that keeps it
// beside the footer.
import { type Locator, type Page, test } from '@playwright/test';
import {
  answerRight,
  answerWrongGrid,
  enterIsland,
  islandAnswer,
  nextRound,
  startPlaying,
} from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN', hasTouch: true, isMobile: true });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

type Box = { x: number; y: number; width: number; height: number };

const overlaps = (a: Box, b: Box): boolean =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/** The box of the rendered words, not of the paragraph: words that overflow a too-narrow
 *  column spill past the paragraph's own box. */
const textBox = (feedback: Locator): Promise<Box | null> =>
  feedback.evaluate((el) => {
    if (!el.textContent?.trim()) return null;
    const range = document.createRange();
    range.selectNodeContents(el);
    const r = range.getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  });

const lineCount = (feedback: Locator): Promise<number> =>
  feedback.evaluate((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const tops = new Set([...range.getClientRects()].map((r) => Math.round(r.top)));
    return tops.size;
  });

/** Misses a grid round until the third miss reveals the answer; other rounds are left
 *  alone. */
async function missUntilRevealed(page: Page): Promise<boolean> {
  for (let miss = 1; miss <= 3; miss += 1) {
    if (!(await answerWrongGrid(page, true))) return false;
  }
  return page.locator('.english-next').isVisible();
}

async function expectFeedbackReadable(page: Page, where: string): Promise<void> {
  const feedback = page.locator('.english-run > .english-feedback');
  await expect(feedback, `${where}: feedback shown`).toHaveText(/\S/);
  const words = await textBox(feedback);
  if (!words) throw new Error(`${where}: feedback has no box`);
  expect(await lineCount(feedback), `${where}: feedback lines`).toBeLessThanOrEqual(3);
  for (const button of await page.locator('.english-run__footer > button:visible').all()) {
    const box = await button.boundingBox();
    if (!box) continue;
    const name = (await button.textContent())?.trim();
    expect(overlaps(words, box), `${where}: feedback under "${name}"`).toBe(false);
  }
  const run = page.locator('.english-run');
  expect(
    await run.evaluate((el) => el.scrollHeight - el.clientHeight),
    `${where}: run scrolls`,
  ).toBe(0);
}

for (const viewport of [
  { width: 568, height: 320 },
  { width: 600, height: 360 },
  { width: 740, height: 360 },
]) {
  test(`${viewport.width}x${viewport.height}: feedback stays readable beside or above the footer`, async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'mobile-pixel',
      'the viewports are set here, one project is enough',
    );
    await page.setViewportSize(viewport);
    await startPlaying(page);
    await enterIsland(page, true);
    let wrongSeen = false;
    let revealSeen = false;
    for (let round = 1; round <= 6; round += 1) {
      const kind = (await islandAnswer(page))?.kind;
      if (!wrongSeen && (await answerWrongGrid(page, true))) {
        wrongSeen = true;
        await expectFeedbackReadable(page, `round ${round} ${kind} after a wrong answer`);
        await answerRight(page, true);
      } else if (wrongSeen && !revealSeen && (await missUntilRevealed(page))) {
        revealSeen = true;
      } else {
        await answerRight(page, true);
      }
      await expect(page.locator('.english-hint')).toBeVisible();
      await expectFeedbackReadable(page, `round ${round} ${kind} done`);
      if (round < 6) await nextRound(page, true, round + 1);
    }
    expect(wrongSeen, 'a wrong answer was measured').toBe(true);
    expect(revealSeen, 'a revealed answer was measured').toBe(true);
  });
}
