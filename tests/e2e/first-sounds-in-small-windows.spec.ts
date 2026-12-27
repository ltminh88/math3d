// "Which words begin with this sound?" in windows no layout was made for. Two of its six pictures
// may be drawn by the game and stand higher than an emoji: then the board is at its tallest. Between
// 701 and 760 px of width the phones' sheet took hold of it as well, made the letter small and moved
// the instruction to the left. Every other board: english-boards-in-small-windows.spec.ts.
import { type Page, test } from '@playwright/test';
import { overlapFaults } from './english-overlap-measure';
import { askInLevelPanel, enterLookLevel, pinDraws } from './english-run-in-level-panel';
import { answerRight } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { currentAnswer } from './look-wb-variants-helpers';
import { presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'the frames are set by the test itself');
});

const WINDOWS = [
  // An 8-inch tablet with the game installed, and in Chrome: the pictures stand beside the letter
  // and the instruction there, as on a phone held sideways.
  [853, 533],
  [962, 601],
  // Beside another app on an iPad: in Safari, then with the game installed.
  [748, 670],
  [795, 760],
  [981, 950],
  [748, 744],
  [750, 790],
  [782, 820],
] as const;
const LOW = 601;
/** Where the buttons are pressed; the windows above are only looked at. */
const PRESSED_IN = { width: 1194, height: 834 };
const SLOT = { skillId: 'en-initial-sound-match', kind: 'same-initial-sound' } as const;

/** The board with two drawn pictures, moved into the level's panel as `askInLevelPanel` does. */
async function askDrawn(page: Page): Promise<void> {
  await page.evaluate((slot) => window.__game?.island.startScript('cec', [slot], 4, 13), SLOT);
  await expect(page.locator('.english-initial-sound-grid img')).toHaveCount(2);
  await page.evaluate(() => {
    const run = document.querySelector<HTMLElement>('#english-test-run');
    if (!run) throw new Error('no run');
    for (const panel of document.querySelectorAll('.level-layer .look-panel')) panel.remove();
    run.className = 'look-panel glass english-panel--asking';
    run.style.cssText = 'z-index: 10000';
    document.querySelector('.level-layer')?.append(run);
  });
}

/** Runs in the page. What a child cannot see or read of the board. */
function faultsInPage(low: boolean): string[] {
  const run = document.querySelector('.english-run') as HTMLElement;
  const item = run.querySelector('.english-run__item') as HTMLElement;
  const faults: string[] = [];
  for (const [name, box] of Object.entries({ panel: run.parentElement, run, item })) {
    const down = (box?.scrollHeight ?? 0) - (box?.clientHeight ?? 0);
    if (down > 1) faults.push(`the ${name} scrolls ${down} px`);
  }
  const board = run.querySelector('.english-widget__body')?.parentElement as HTMLElement;
  const letter = run.querySelector('.english-sound-letter') as HTMLElement;
  const size = Number.parseFloat(getComputedStyle(letter).fontSize);
  if (size < (low ? 28 : 44)) faults.push(`the letter is ${size} px`);
  const words = document.createRange();
  words.selectNodeContents(run.querySelector('.english-cue') as HTMLElement);
  const [cue, wide] = [words.getBoundingClientRect(), board.getBoundingClientRect()];
  const off = Math.round((cue.left + cue.right - wide.left - wide.right) / 2);
  if (!low && Math.abs(off) > 12) faults.push(`the instruction stands ${off} px off the middle`);
  for (const card of run.querySelectorAll('.english-initial-sound-grid .english-choice')) {
    const { top, bottom, width, height } = card.getBoundingClientRect();
    if (top < 0 || bottom > innerHeight) faults.push('a picture is off the screen');
    if (Math.min(width, height) < 56) faults.push(`a card of ${width}x${height}`);
  }
  return faults;
}

for (const lang of ['vi', 'en'])
  for (const [pictures, ask] of [
    ['emoji', (page: Page) => askInLevelPanel(page, [SLOT], 13)],
    ['drawn pictures', askDrawn],
  ] as const)
    test(`first sounds with ${pictures} fit small and shared windows (${lang})`, async ({
      page,
    }, info) => {
      const press = presser(info);
      await pinDraws(page);
      await page.addInitScript(
        (chosen) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: chosen })),
        lang,
      );
      await enterLookLevel(page, press, 15);
      page.setDefaultTimeout(15_000);
      const wrong: string[] = [];
      const look = async (state: string) => {
        for (const [width, height] of WINDOWS) {
          await page.setViewportSize({ width, height });
          for (const fault of [
            ...(await page.evaluate(faultsInPage, height <= LOW)),
            ...(await overlapFaults(page)),
          ])
            wrong.push(`${width}x${height} ${state}: ${fault}`);
        }
        await page.setViewportSize(PRESSED_IN);
      };
      const cards = page.locator('.english-initial-sound-grid button');
      const next = page.locator('.english-next');
      const askAnew = async () => {
        await page.setViewportSize(PRESSED_IN);
        await ask(page);
        await expect(cards).toHaveCount(6);
      };
      await askAnew();
      await look('asked');
      await press(page.locator('.english-hint'));
      await look('with a hint');

      await askAnew();
      const right = await currentAnswer(page);
      if (right?.kind !== 'same-initial-sound') throw new Error('another question');
      const words = await cards.evaluateAll((all) => all.map((card) => card.ariaLabel ?? ''));
      await press(cards.nth(words.findIndex((word) => !right.words.includes(word))));
      await press(page.locator('.english-check'));
      await expect(page.locator('.english-feedback')).not.toBeEmpty();
      await expect(next, 'still to be answered').toBeHidden();
      await look('answered wrong');

      await askAnew();
      await answerRight(page, true);
      await expect(next).toBeVisible();
      await look('answered');
      expect(wrong.slice(0, 20), `${wrong.length} faults`).toEqual([]);
    });
