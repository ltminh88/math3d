// What the stages of grade-1 maths really ask, in every state a child brings a question to (asked,
// each of three hints, wrong under the last hint, done), on tablets, in shared windows and on phones:
// nothing to scroll, nothing cut, covered or too small to press. The skills come from the level
// itself, so a stage is measured in both languages from the day its questions are written.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import {
  measurePanelInPage,
  type SweepRecord,
  sweepSkillLevelInPage,
} from './level-states-sweep-drive';
import { giveTheDeviceAVoice } from './spoken-questions';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

const SCREENS = [
  [1194, 834],
  [834, 1194],
  [1024, 694],
  [795, 834],
  [1007, 601],
  [412, 839],
  [375, 667],
  [844, 390],
  [667, 375],
] as const;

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

const faultsOf = (state: SweepRecord): string[] =>
  [
    state.state.startsWith('present-error') && 'no question',
    state.scrollY > 1 && `scrolls ${state.scrollY} px`,
    state.scrollX > 1 && `scrolls ${state.scrollX} px sideways`,
    state.smallButtons > 0 && 'a button under 44 px',
    state.smallText > 0 && 'words under 13 px',
    state.clipped > 0 && 'something cut off',
    state.covered > 0 && 'a button under something',
    state.overlaps > 0 && 'two things over each other',
    state.flatPictures > 0 && 'a picture squeezed flat',
    state.escapedPictureParts > 0 && 'a picture out of its frame',
    state.hintInSight === false && 'the hint button out of sight',
  ].filter((fault): fault is string => Boolean(fault));

for (const lang of ['vi', 'en'])
  test(`every question of grade-1 maths fits every screen (${lang})`, async ({ page }) => {
    await openStage(page, lang);
    const skills = await page.evaluate(() => window.__levelSweep?.skills.length ?? 0);
    expect(skills).toBeGreaterThan(3);
    const wrong: string[] = [];
    for (const [width, height] of SCREENS) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(150); // The camera and the card follow the new size.
      const states = await page.evaluate(sweepSkillLevelInPage, {
        level: 'math1',
        tiers: [1, 2, 3],
        seeds: [1, 2],
        measureSource: measurePanelInPage.toString(),
      });
      expect(new Set(states.map(({ label }) => label)).size).toBe(skills * 6);
      expect(states.filter(({ state }) => state === 'hint3-step1').length).toBe(skills * 6);
      for (const state of states)
        for (const fault of faultsOf(state))
          wrong.push(`${width}x${height} ${state.label} ${state.state}: ${fault} ${state.sample}`);
    }
    expect(wrong.slice(0, 20), `${wrong.length} faults`).toEqual([]);
  });
