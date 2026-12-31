// The window ranges where grade-1 maths cards once had to scroll: a phone upright under the
// browser's bars, a tablet window beside another app, a low computer window. The hardest
// sizes of each range, with the questions that overflowed there, in every state a child
// brings them to, must fit without scrolling and with no letter covered.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { measurePanelInPage, sweepSkillLevelInPage } from './level-states-sweep-drive';
import { giveTheDeviceAVoice } from './spoken-questions';
import { textCoveredOnCard } from './text-covered-on-card';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

// Upright 345-480 x 600-740, sideways 701-999 x 560-690, and the wider sideways
// 1000-1024 x 560-569 / 641-655: the sizes just above the card's own steps, where
// the room runs out first.
const SIZES: [number, number][] = [
  [360, 600],
  [345, 621],
  [360, 621],
  [375, 621],
  [412, 621],
  [480, 621],
  [360, 640],
  [375, 647],
  [360, 663],
  [345, 701],
  [360, 701],
  [390, 701],
  [360, 720],
  [701, 560],
  [834, 560],
  [999, 560],
  [829, 580],
  [834, 600],
  [962, 601],
  [841, 613],
  [701, 641],
  [730, 641],
  [748, 641],
  [999, 641],
  [1000, 560],
  [1000, 641],
  [1024, 645],
  [701, 668],
  [720, 680],
];

// skill:tier:seed, the questions measured longest in these windows.
const QUESTIONS: Record<string, string[]> = {
  vi: [
    'g1-add-within-10:2:5',
    'g1-column-sums:1:1',
    'g1-count-to-10:2:294',
    'g1-count-to-10:3:80',
    'g1-days-of-the-week:2:1',
    'g1-hours-on-the-clock:1:25',
    'g1-hours-on-the-clock:1:43',
    'g1-how-many-and:2:31',
    'g1-join-groups:2:17',
    'g1-measure-cm:1:1',
    'g1-picture-story:1:1',
    'g1-picture-story:1:28',
    'g1-picture-story:1:95',
    'g1-take-some-away:2:150',
    'g1-tens-and-ones:1:1',
    'g1-word-problems-100:1:1',
  ],
  en: [
    'g1-column-sums:1:1',
    'g1-count-to-10:2:94',
    'g1-count-to-10:3:130',
    'g1-count-to-10:3:9',
    'g1-days-of-the-week:2:10',
    'g1-hours-on-the-clock:1:24',
    'g1-hours-on-the-clock:1:43',
    'g1-how-many-and:2:24',
    'g1-hundred-chart:1:1',
    'g1-join-groups:2:3',
    'g1-measure-cm:1:3',
    'g1-picture-story:1:1',
    'g1-picture-story:1:178',
    'g1-picture-story:1:32',
    'g1-take-some-away:2:61',
    'g1-take-some-away:2:89',
    'g1-tens-and-ones:1:1',
    'g1-to-twenty:1:1',
    'g1-to-twenty:2:5',
    'g1-word-problems-100:1:1',
  ],
};

// The panel measure, with what lies over the letters and how far apart the answers stand.
const measureSource = `(level) => {
  const measure = (${measurePanelInPage.toString()})(level);
  const covered = Object.entries((${textCoveredOnCard.toString()})())
    .map(([what, pixels]) => what + ' ' + pixels + ' px')
    .join(', ');
  let answerGap = -1;
  for (const row of document.querySelectorAll('.math1-panel :is(.kit-choices, .kit-verdict)')) {
    if (!row.getClientRects().length || row.children.length < 2) continue;
    const style = getComputedStyle(row);
    const gap = Math.min(
      Number.parseFloat(style.rowGap) || 0,
      Number.parseFloat(style.columnGap) || 0,
    );
    answerGap = answerGap < 0 ? gap : Math.min(answerGap, gap);
  }
  return { ...measure, covered, answerGap };
}`;

async function openStage(page: Page, lang: string): Promise<void> {
  await page.addInitScript((language) => {
    Object.assign(globalThis, { __MATH1_READY__: true });
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: language }));
  }, lang);
  await giveTheDeviceAVoice(page); // Its loudspeaker takes room beside the question.
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  expect(await page.evaluate(() => window.__game?.enterHomeLevel('math1', 1))).toBe('entered');
  await expect(page.locator('.math1-panel .kit-step')).toBeVisible();
  // The level is played in the number castle; the shared walk looks for parts named after a level.
  await page.evaluate(() => {
    for (const part of ['guide', 'progress', 'hint-button', 'next'])
      document.querySelector(`.numberfort-${part}`)?.classList.add(`math1-${part}`);
  });
}

for (const lang of ['vi', 'en'])
  test(`grade-1 maths fits the small window ranges (${lang})`, async ({ page }) => {
    await openStage(page, lang);
    const wrong: string[] = [];
    for (const [width, height] of SIZES) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(150); // The camera and the card follow the new size.
      for (const question of QUESTIONS[lang] ?? []) {
        const [skill, tier, seed] = question.split(':');
        const states = await page.evaluate(sweepSkillLevelInPage, {
          level: 'math1',
          skills: [skill ?? ''],
          tiers: [Number(tier)],
          seeds: [Number(seed)],
          measureSource,
        });
        expect(states.length, question).toBeGreaterThan(0);
        for (const state of states as ((typeof states)[number] & {
          covered: string;
          answerGap: number;
        })[]) {
          const at = `${width}x${height} ${state.label} ${state.state}`;
          if (state.state.startsWith('present-error')) wrong.push(at);
          if (state.scrollY > 1) wrong.push(`${at}: scrolls ${state.scrollY} px`);
          if (state.covered) wrong.push(`${at}: ${state.covered}`);
          if (state.answerGap >= 0 && state.answerGap < 7.5)
            wrong.push(`${at}: answers ${state.answerGap} px apart`);
        }
      }
    }
    expect(wrong, `${wrong.length} faulty states`).toEqual([]);
  });
