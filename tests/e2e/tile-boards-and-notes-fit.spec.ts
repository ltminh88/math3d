// The two-shape tiling board and the pick-notes question fit without
// scrolling on iPad frames (Safari bar shown or not) and 1280x720, in every
// state a child meets them in: asking, each hint, a wrong answer and a second
// wrong answer with the hints open, and done. Phone portrait is measured by
// the sweep, not gated here. One test per level and language, one in-page
// walk per frame, so each test stays short on a slow machine.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { type SweepMeasure, sweepSkillLevelInPage } from './level-states-sweep-drive';

/**
 * Scroll only, panel and anything inside it that can scroll: that is all this
 * spec gates, and the full panel measure would make each test several times
 * slower. Serialized into the page, so it stays self-contained.
 */
function scrollMeasure(level: string): SweepMeasure {
  const panel = document.querySelector(`.${level}-panel`) as HTMLElement | null;
  let scrollY = 0;
  let scrollX = 0;
  if (panel) {
    scrollY = panel.scrollHeight - panel.clientHeight;
    scrollX = panel.scrollWidth - panel.clientWidth;
    for (const el of panel.querySelectorAll('*')) {
      const node = el as HTMLElement;
      const style = getComputedStyle(node);
      if (/auto|scroll/.test(style.overflowY))
        scrollY = Math.max(scrollY, node.scrollHeight - node.clientHeight);
      if (/auto|scroll/.test(style.overflowX))
        scrollX = Math.max(scrollX, node.scrollWidth - node.clientWidth);
    }
  }
  return {
    scrollY: Math.max(0, Math.round(scrollY)),
    scrollX: Math.max(0, Math.round(scrollX)),
    smallButtons: 0,
    smallText: 0,
    minText: 0,
    clipped: 0,
    covered: 0,
    hintInSight: null,
    nextInSight: null,
    sample: panel ? '' : 'no panel',
    pic: 0,
    picText: 0,
    flatPictures: 0,
    overlaps: 0,
    brokenAnswers: 0,
    escapedPictureParts: 0,
  };
}

test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'one touch project is enough');
});

const FRAMES = [
  { width: 744, height: 1133 },
  { width: 768, height: 1024 },
  { width: 810, height: 1080 },
  { width: 820, height: 1180 },
  { width: 834, height: 1194 },
  { width: 1024, height: 768 },
  { width: 1133, height: 744 },
  { width: 1194, height: 834 },
  { width: 1280, height: 720 },
  { width: 744, height: 1058 },
  { width: 768, height: 950 },
  { width: 810, height: 1006 },
  { width: 820, height: 1106 },
  { width: 834, height: 1120 },
  { width: 1024, height: 694 },
  { width: 1080, height: 735 },
  { width: 1133, height: 670 },
  { width: 1180, height: 746 },
  { width: 1194, height: 760 },
];
// English words run longer, so the widest and the shortest frames are the
// ones that can overflow; the rest are covered in Vietnamese.
const FRAMES_EN = FRAMES.filter((frame) => frame.width === 1280 || frame.width === 1194);

const LEVELS: Array<{ level: string; skills: string[] }> = [
  { level: 'workshop', skills: ['meas-area-count', 'meas-area-equal'] },
  { level: 'market', skills: ['money-pick-notes'] },
];

async function openLevel(page: Page, level: string, lang: string): Promise<void> {
  await page.addInitScript(
    (l) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: l })),
    lang,
  );
  await startPlaying(page);
  await page.evaluate(() =>
    window.__game?.seedProgress({
      bridgeComplete: true,
      completedLevels: [
        'field',
        'forest',
        'city',
        'tower',
        'garden',
        'valley',
        'workshop',
        'cave',
        'market',
        'numberfort',
      ],
    }),
  );
  await page.evaluate((l) => window.__game?.enterLevel(l as never), level);
  await expect(page.locator(`.${level}-panel`)).toBeVisible();
}

for (const lang of ['vi', 'en'])
  for (const { level, skills } of LEVELS)
    test(`${level} (${lang}): tile boards and pick-notes fit without scrolling`, async ({
      page,
    }) => {
      await openLevel(page, level, lang);
      const bad: string[] = [];
      let looked = 0;
      let wrongAgain = 0;
      let done = 0;
      const frames = lang === 'en' ? FRAMES_EN : FRAMES;
      for (const frame of frames) {
        await page.setViewportSize(frame);
        const states = await page.evaluate(sweepSkillLevelInPage, {
          level,
          skills,
          tiers: [2, 3],
          seeds: [1, 2],
          wrongTwice: true,
          measureSource: scrollMeasure.toString(),
        });
        looked += states.length;
        for (const state of states) {
          if (state.state.startsWith('wrong-again')) wrongAgain += 1;
          if (state.state === 'done') done += 1;
          if (state.scrollY > 1 || state.scrollX > 1)
            bad.push(
              `${frame.width}x${frame.height} ${state.label} ${state.state}: ` +
                `${state.scrollY}/${state.scrollX} px out of sight`,
            );
        }
      }
      // Every skill x tier x seed on every frame reaches a second wrong
      // answer and done, so those states really were looked at.
      const questions = frames.length * skills.length * 2 * 2;
      expect(done, 'done states looked at').toBe(questions);
      expect(wrongAgain, 'second-wrong states looked at').toBeGreaterThanOrEqual(questions);
      expect(looked, 'states looked at').toBeGreaterThan(questions * 5);
      expect(bad).toEqual([]);
    });
