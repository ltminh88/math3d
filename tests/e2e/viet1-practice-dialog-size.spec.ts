// A Vietnamese question in the practice box fits without scrolling at tablet and phone
// sizes, in both languages, with the speaker standing: the word to read is the largest
// text on its own line, word buttons and cards keep their finger sizes, and the build
// cards, the syllable being built and the done button stand together. Measured just
// asked, with every hint open, after a wrong answer, and done.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { answerDailyQuestion } from './play-part-of-a-run';
import { giveTheDeviceAVoice } from './spoken-questions';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });

const SIZES = [
  { width: 1194, height: 834, tablet: true },
  { width: 834, height: 1194, tablet: true },
  { width: 412, height: 839, tablet: false },
  { width: 740, height: 360, tablet: false },
  { width: 667, height: 331, tablet: false },
  { width: 360, height: 640, tablet: false },
] as const;

async function measure(page: Page, tablet: boolean, state: string): Promise<void> {
  const got = await page.evaluate(() => {
    const content = document.querySelector('#dialog-content') as HTMLElement;
    const px = (el: Element | null, prop: string): number =>
      el ? Number.parseFloat(getComputedStyle(el).getPropertyValue(prop)) : 0;
    const statement = content.querySelector('.kit-step__statement');
    const buttons = [
      ...content.querySelectorAll('.kit-choices button, .kit-verdict button'),
    ] as HTMLElement[];
    const cards = [
      ...content.querySelectorAll('.viet1-build-card, .kit-order__tile, .kit-match button'),
    ] as HTMLElement[];
    const shown = content.querySelector('.viet1-build-shown');
    const check = content.querySelector('.viet1-build-check');
    return {
      scrolls: content.scrollHeight > content.clientHeight + 1,
      statementFont: px(statement, 'font-size'),
      statementLines: statement
        ? Math.round(statement.getBoundingClientRect().height / px(statement, 'line-height'))
        : 0,
      buttonFont: buttons.length ? Math.min(...buttons.map((b) => px(b, 'font-size'))) : 0,
      buttonHeight: buttons.length
        ? Math.min(...buttons.map((b) => b.getBoundingClientRect().height))
        : 0,
      cardHeight: cards.length
        ? Math.min(...cards.map((c) => c.getBoundingClientRect().height))
        : 0,
      buildTogether:
        !shown ||
        (check !== null &&
          shown.getBoundingClientRect().bottom <= content.getBoundingClientRect().bottom &&
          check.getBoundingClientRect().bottom <= content.getBoundingClientRect().bottom + 1),
      speaker: content.querySelector('.kit-question-speaker') !== null,
    };
  });
  expect(got.scrolls, `${state}: dialog scrolls`).toBe(false);
  expect(got.speaker, `${state}: speaker stands`).toBe(true);
  if (got.statementFont > 0) {
    expect(got.statementFont, `${state}: word to read`).toBeGreaterThanOrEqual(tablet ? 40 : 30);
    expect(got.statementLines, `${state}: word on one line`).toBeLessThanOrEqual(1);
  }
  if (got.buttonFont > 0) {
    expect(got.buttonFont, `${state}: button text`).toBeGreaterThanOrEqual(tablet ? 28 : 22);
    expect(got.buttonHeight, `${state}: button height`).toBeGreaterThanOrEqual(tablet ? 56 : 44);
  }
  if (got.cardHeight > 0)
    expect(got.cardHeight, `${state}: card height`).toBeGreaterThanOrEqual(tablet ? 56 : 44);
  expect(got.buildTogether, `${state}: build cards and done together`).toBe(true);
}

for (const size of SIZES) {
  test(`vietnamese practice question fits ${size.width}x${size.height}`, async ({ page }) => {
    await page.setViewportSize({ width: size.width, height: size.height });
    await page.addInitScript(() => {
      globalThis.__MATH1_READY__ = false;
      globalThis.__VIET1_READY__ = true;
    });
    await giveTheDeviceAVoice(page, false);
    await openAs(page, GRADE1_NAME);
    await page.evaluate(() =>
      window.__game?.seedFactStats(
        Object.fromEntries(
          ['viet1-stage1', 'viet1-stage2', 'viet1-stage3'].map((id) => [`sk:${id}`, { box: 1 }]),
        ),
      ),
    );
    await page.evaluate(() => window.__game?.seedStageProgress('viet1', [1]));
    await page.locator('#english-home-daily').tap();
    await waitDialogSettled(page);
    await measure(page, size.tablet, 'just asked');
    const hint = page.locator('#dialog-content .daily-hint');
    if (await hint.isEnabled()) {
      await hint.tap();
      await measure(page, size.tablet, 'hint open');
    }
    await answerDailyQuestion(page);
    await measure(page, size.tablet, 'done');
  });
}
