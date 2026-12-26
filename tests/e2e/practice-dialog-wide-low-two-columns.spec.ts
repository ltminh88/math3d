// On wide but low frames the maths practice dialog stands in two columns, so every question
// fits without scrolling, the words keep their size and nothing runs under the close button.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { walkPracticeQuestions } from './practice-question-walk';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'desktop-chromium', 'the frames are set by the test itself');
});

const FRAMES = [
  { width: 1007, height: 601 },
  { width: 1024, height: 600 },
  { width: 1280, height: 660 },
  { width: 1366, height: 605 },
  { width: 1366, height: 650 },
];

interface Look {
  /** How far anything of the question scrolls, px. */
  scroll: number;
  /** The picture, or the story when there is none, stands beside the steps and not above them. */
  beside: boolean;
  /** Buttons that hang out of the dialog. */
  clipped: number;
  /** Buttons and lines of words that run under the button that closes the dialog. */
  underClose: number;
  /** Sizes of the words, px; 0: not on the screen. */
  story: number;
  hint: number;
}

/** Runs in the page, without anything from outside, so it can be sent there as source. */
function lookInPage(): Look {
  const one = (selector: string) => document.querySelector(selector) as HTMLElement;
  const boxOf = (selector: string) => one(selector).getBoundingClientRect();
  const fontOf = (el: Element | null) =>
    el ? Number.parseFloat(getComputedStyle(el).fontSize) : 0;
  const dialog = one('#dialog');
  const steps = one('.daily-steps');
  const around = dialog.getBoundingClientRect();
  const close = boxOf('#dialog .dialog-close');
  const meets = (box: DOMRect, slack: number) =>
    box.right > close.left + 1 && box.top < close.bottom - slack && box.bottom > close.top + slack;
  const buttons = [...document.querySelectorAll('#dialog-content button')]
    .map((button) => button.getBoundingClientRect())
    .filter((box) => box.width > 0 && box.height > 0);
  const words = document.createRange();
  words.selectNodeContents(steps);
  const picture = document.querySelector('.daily-scene > .dialog-scene');
  const left = picture ? boxOf('.daily-scene') : boxOf('.kit-step-card__story');
  const right = picture ? boxOf('.daily-steps') : boxOf('.kit-step-card__steps');
  return {
    scroll: Math.max(
      dialog.scrollHeight - dialog.clientHeight,
      steps.scrollHeight - steps.clientHeight,
    ),
    beside: left.right <= right.left + 1 && left.top < right.bottom && right.top < left.bottom,
    clipped: buttons.filter((box) => box.bottom > around.bottom + 1 || box.top < around.top - 1)
      .length,
    underClose:
      buttons.filter((box) => meets(box, 0)).length +
      // A line of words is higher than its letters by about 3 px on either side.
      [...words.getClientRects()].filter((line) => line.width > 0 && meets(line, 3)).length,
    story: fontOf(one('.kit-step-card__story')),
    hint: fontOf(document.querySelector('.daily-hint-area:not([hidden])')),
  };
}

for (const lang of ['vi', 'en'] as const)
  test(`every maths question fits wide low frames in two columns, ${lang}`, async ({ page }) => {
    await page.addInitScript(
      (words) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: words })),
      lang,
    );
    await openAs(page, GRADE3_NAME);
    await page.evaluate(() => window.__game?.openPracticeItem('num-order-1000', 1, 1));
    await waitDialogSettled(page);
    const found: string[] = [];
    for (const frame of FRAMES) {
      await page.setViewportSize(frame);
      for (const asks of ['with a picture', 'in words'] as const) {
        const states = await walkPracticeQuestions<Look>(page, asks, lookInPage.toString());
        const tell = (what: string, wrong: (look: Look) => boolean): void => {
          const some = states.filter(wrong);
          if (some.length > 0)
            found.push(
              `${frame.width}x${frame.height} ${asks}: ${what} in ${some.length} of ` +
                `${states.length} states (${JSON.stringify(some[0])})`,
            );
        };
        tell('scrolls', ({ scroll }) => scroll > 1);
        tell('not in two columns', ({ beside }) => !beside);
        tell('buttons outside', ({ clipped }) => clipped > 0);
        tell('something under the close button', ({ underClose }) => underClose > 0);
        tell('small story', ({ story }) => story < 18);
        tell('small hint', ({ hint }) => hint > 0 && hint < 16);
      }
    }
    expect(found).toEqual([]);
  });
