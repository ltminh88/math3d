// The words of an answer stand inside their button, and the button inside its panel. On a phone held
// sideways with Safari's bars the four buttons of a row share a narrow card, and "19:00" ran over
// the edge of a button 45 px wide; beside a notch the card is narrower still. Every question of the
// levels that ask through a step card is put through the level's own controller, because few of
// them have long answers.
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

/** The smallest phones, and the screens where the panel is a column up to 400 px wide at the right. */
const NARROW_PANELS = [
  { width: 320, height: 568 },
  { width: 360, height: 640 },
  { width: 1180, height: 820 },
  { width: 1194, height: 834 },
  { width: 1366, height: 1024 },
  { width: 1440, height: 900 },
];

/** The answers to choose from that run past the panel: a number read out is longer than the column.
    Of forty numbers to read out one has a short answer beside three long ones, 27 px past it. */
function answersPastThePanelInPage(level: string): string[] {
  const hook = (
    window as unknown as {
      __levelSweep: {
        skills: readonly string[];
        present(skill: string, seed: number, tier: number): { kind: string }[];
      };
    }
  ).__levelSweep;
  const past: string[] = [];
  let looked = 0;
  for (const skill of hook.skills)
    for (const tier of [1, 2, 3])
      for (let seed = 1; seed <= (skill.startsWith('num-read-write') ? 60 : 8); seed++) {
        if (hook.present(skill, seed, tier)[0]?.kind !== 'choice') continue;
        looked++;
        const panel = document.querySelector<HTMLElement>(`.${level}-panel`);
        if (!panel) return [`no ${level} panel`];
        const end = panel.getBoundingClientRect().right;
        const inner = end - Number.parseFloat(getComputedStyle(panel).paddingRight);
        for (const button of panel.querySelectorAll('.kit-step:last-child .kit-choices button')) {
          const over = button.getBoundingClientRect().right - inner;
          if (over > 1)
            past.push(`${skill} t${tier} s${seed} "${button.textContent}" ${over.toFixed(0)}`);
        }
      }
  return looked > 10 ? past : [`only ${looked} questions with answers to choose from`];
}

for (const level of ['cave', 'market', 'numberfort', 'garden', 'workshop'] as const)
  for (const lang of ['vi', 'en'])
    test(`no answer of the ${level} runs past a narrow panel in ${lang}`, async ({ page }) => {
      await openLevel(page, level, lang);
      const wrong: string[] = [];
      for (const { width, height } of NARROW_PANELS) {
        await page.setViewportSize({ width, height });
        const past = await page.evaluate(answersPastThePanelInPage, level);
        wrong.push(...past.map((answer) => `${width}x${height} ${answer}`));
      }
      expect(wrong).toEqual([]);
    });
