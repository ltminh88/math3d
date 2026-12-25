// The words of an answer stand inside their button. On a phone held sideways with Safari's bars
// the four buttons of a row share a narrow card, and "19:00" ran over the edge of a button 45 px
// wide; beside a notch the card is narrower still. Every question of the levels that ask through a
// step card is put through the level's own controller, because few of them have long answers.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { sweepSkillLevelInPage } from './level-states-sweep-drive';
import { openLevel, STEP_CARD_LEVELS } from './phone-sideways-panel-faults';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'it sets the frames itself');
});

/** Phones under Safari's bars and small upright ones; what a notch takes on a side and below. */
const FRAMES: { width: number; height: number; side?: number; below?: number }[] = [
  { width: 568, height: 320 },
  { width: 640, height: 360 },
  { width: 667, height: 331 },
  { width: 693, height: 320, side: 49, below: 17 },
  { width: 812, height: 325, side: 50, below: 21 },
  { width: 360, height: 640 },
  { width: 375, height: 553 },
];

/** The answers of the step in hand whose words come nearer to the edge than its line is thick. */
function wordsOutsideInPage(level: string): { sample: string } {
  const outside: string[] = [];
  for (const button of document.querySelectorAll(`.${level}-panel .kit-step:last-child button`)) {
    const box = button.getBoundingClientRect();
    if (box.width === 0) continue;
    const words = document.createRange();
    words.selectNodeContents(button);
    const lines = [...words.getClientRects()].filter((line) => line.width >= 1);
    const over = Math.max(
      ...lines.map((line) => Math.max(box.left - line.left, line.right - box.right)),
    );
    if (over > -2) outside.push(`"${button.textContent}" ${over.toFixed(1)}`);
  }
  return { sample: outside.join(', ') };
}

async function setFrame(page: Page, { width, height, side = 0, below = 0 }: (typeof FRAMES)[0]) {
  await page.setViewportSize({ width, height });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setSafeAreaInsetsOverride', {
    insets: { left: side, right: side, bottom: below },
  });
  await cdp.detach();
}

for (const level of STEP_CARD_LEVELS)
  for (const lang of ['vi', 'en'])
    test(`the answers of the ${level} stand inside their buttons in ${lang}`, async ({ page }) => {
      await openLevel(page, level, lang);
      const wrong: string[] = [];
      for (const frame of FRAMES) {
        await setFrame(page, frame);
        const states = await page.evaluate(sweepSkillLevelInPage, {
          level,
          tiers: [1, 2, 3],
          seeds: [1, 2],
          measureSource: wordsOutsideInPage.toString(),
        });
        expect(states.length, 'states looked at').toBeGreaterThan(100);
        for (const { label, state, sample } of states)
          if (sample && state.startsWith('asking'))
            wrong.push(`${frame.width}x${frame.height} ${label} ${state}: ${sample}`);
      }
      expect(wrong).toEqual([]);
    });
