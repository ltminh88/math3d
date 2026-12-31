// The question that ends a run of the field, the forest, the city and the tower stands in a sheet at
// the bottom of every upright window. The remark after a wrong answer opened under the answers and
// pushed all of them up by a line and its margin. Here it is answered wrong with real taps, and no
// answer may move; then the same remark is taken away and put back in the other upright windows.
// (The levels' own questions: answers-stay-when-the-remark-opens.spec.ts.)
import { type Locator, type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { type ChallengeStep, openChallengeRound, typeOnPad } from './open-challenge-round';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

/** Upright phones, an iPad beside another app, an upright iPad: the first is answered by hand. */
const WINDOWS = [
  [390, 797],
  [360, 616],
  [504, 1194],
  [704, 786],
  [834, 1170],
] as const;
/** A tap lands where it was aimed: nothing moves by more than a hair. */
const A_HAIR = 2;

type Places = [name: string, top: number][];
/** Every key, choice and "done" of the question. The bulb stands beside the title, over them. */
const answers = (page: Page): Promise<Places> =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('.reasoning-round .kit-step button')]
      .filter((button) => button.getClientRects().length > 0)
      .map((button) => [button.textContent?.trim() ?? '', button.getBoundingClientRect().top]),
  );

function moved(before: Places, after: Places): string[] {
  expect(before.length).toBeGreaterThan(1);
  expect(after.length).toBe(before.length);
  return before.flatMap(([name, top], i) => {
    const by = Math.round((after[i]?.[1] ?? 0) - top);
    return Math.abs(by) > A_HAIR ? [`"${name}" by ${by} px`] : [];
  });
}

async function answerWrong(row: Locator, step: ChallengeStep): Promise<void> {
  if (step.kind === 'number') await typeOnPad(row.locator('.kit-pad'), step.answer + 1);
  else if (step.kind === 'verdict') await row.locator(`[data-verdict="${!step.answer}"]`).tap();
  else if (step.kind === 'choice')
    await row.locator('.kit-choices button').filter({ hasNotText: step.label }).first().tap();
  else {
    await row.locator(`[data-choice="${step.ids[0]}"]`).tap();
    await row.locator('.kit-multi__done').tap();
  }
}

for (const region of ['field', 'tower'] as const)
  test(`${region}: the answers of the extra question stay when the remark opens`, async ({
    page,
  }) => {
    await page.addInitScript(() => {
      // The same questions every time: a run of the field may open with a plot to plant instead.
      let state = 8;
      Math.random = () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    });
    const [step] = await openChallengeRound(page, region);
    const round = page.locator('.reasoning-round');
    const remark = round.locator('.feedback');
    await page.setViewportSize({ width: WINDOWS[0][0], height: WINDOWS[0][1] });
    await page.evaluate(() => document.fonts.ready);
    const before = await answers(page);
    await answerWrong(round.locator('.kit-step').first(), step as ChallengeStep);
    await expect(remark).toHaveClass(/gentle/);
    await expect(remark).toBeInViewport({ ratio: 1 });
    // A tapped button stays pressed, two pixels lower, for half a second.
    const pressed = () => page.evaluate(() => !!document.querySelector('button:active'));
    await expect.poll(pressed).toBe(false);
    expect(moved(before, await answers(page)), 'after a real wrong answer').toEqual([]);

    const words = await remark.innerText();
    for (const [width, height] of WINDOWS.slice(1)) {
      await page.setViewportSize({ width, height });
      await remark.evaluate((el) => el.replaceChildren());
      const without = await answers(page);
      await remark.evaluate((el, text) => el.append(text), words);
      await expect(remark).toBeInViewport({ ratio: 1 });
      expect(moved(without, await answers(page)), `${width}x${height}`).toEqual([]);
    }
  });
