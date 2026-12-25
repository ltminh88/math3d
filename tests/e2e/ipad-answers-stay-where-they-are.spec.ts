// iPads, the five levels that ask on a step card (garden, number fort, market, workshop, cave). A hint
// used to open below the answers, so in a panel docked at the bottom, which grows upwards, it pushed
// them up by 40 to 100 px: a whole row of keys, under a finger that was about to tap again. A large
// iPad's panel hung from the top instead, and there every finished step pushed them down, by up to
// 170 px. Every question of these levels is asked here: with each hint, after a wrong answer and at
// each next step the answers are where they were, the picture keeps its size, the words are in sight
// and nothing in the panel has to be scrolled to.
import { test } from '@playwright/test';
import { askEveryQuestion, openStepCardLevel, STEP_CARD_PANELS } from './ipad-answers-stay-measure';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'the frames are set by the test itself');
});

/** One of each arrangement: a panel at the right, at the right or across by the question, across the
    lowest screen, upright. */
const FRAMES = [
  [1194, 834],
  [1366, 950],
  [1180, 820],
  [1024, 661],
  [744, 1058],
  [820, 1180],
] as const;

for (const level of STEP_CARD_PANELS)
  for (const lang of ['vi', 'en'])
    test(`${level}: hints, remarks and next steps leave the answers where they are (${lang})`, async ({
      page,
    }) => {
      await openStepCardLevel(page, lang, level);
      for (const frame of FRAMES) {
        const { asked, faults } = await askEveryQuestion(page, level, frame);
        expect(asked, frame.join('x')).toBeGreaterThan(20);
        expect.soft(faults, frame.join('x')).toEqual([]);
      }
    });

// Which of two shapes covers more squares is seen when they stand side by side. One above the other
// they took half of an upright screen and hid the workbench.
test('workshop: two shapes to compare stand side by side on an upright iPad', async ({ page }) => {
  await openStepCardLevel(page, 'vi', 'workshop');
  const faults: string[] = [];
  let looked = 0;
  for (const [width, height] of [
    [744, 1058],
    [768, 950],
    [820, 1180],
    [834, 1194],
    [1024, 1366],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(300);
    const pairs = await page.evaluate(() => {
      const hook = window.__levelSweep;
      const panel = document.querySelector('.workshop-panel');
      const hint = document.querySelector<HTMLButtonElement>('.workshop-hint-button');
      if (!hook || !panel || !hint) throw new Error('the workshop cannot be asked');
      const found: { name: string; apart: number }[] = [];
      for (const skill of hook.skills)
        for (const tier of [1, 2, 3] as const)
          for (const seed of [1, 2, 3]) {
            hook.present(skill, seed, tier);
            const look = (when: string) => {
              const [one, other] = [
                ...panel.querySelectorAll('.workshop-tiles--pair .workshop-tiles__shape'),
              ].map((shape) => shape.getBoundingClientRect());
              if (!one || !other) return;
              // On a line of its own the second shape starts below the end of the first.
              const apart = Math.round(Math.max(0, other.top - one.bottom + 1));
              found.push({ name: `${skill} t${tier}, ${when}`, apart });
            };
            look('asked');
            hint.click();
            look('with a hint');
          }
      return found;
    });
    looked += pairs.length;
    for (const { name, apart } of pairs)
      if (apart > 0) faults.push(`${width}x${height} ${name}: one above the other`);
  }
  expect(looked, 'pairs looked at').toBeGreaterThan(20);
  expect(faults, faults.join('\n')).toEqual([]);
});
