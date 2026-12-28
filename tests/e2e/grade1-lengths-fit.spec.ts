// The length questions of grade-1 maths on every screen: things lying level to compare, and
// things on a ruler to measure. Nothing scrolls or is cut, the difference between two lengths
// stays over 12 px, and the numbers on the ruler stay over 11 px without touching.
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
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

const COMPARE = 'g1-longer-shorter';
const SCREENS = [
  [1194, 834],
  [834, 1194],
  [795, 834],
  [748, 720],
  [561, 670],
  [412, 839],
  [375, 667],
  [360, 740],
  [375, 553],
  [360, 640],
  [844, 390],
  [780, 360],
  [667, 375],
] as const;

async function openStage(page: Page, lang: string): Promise<void> {
  await page.addInitScript((language) => {
    Object.assign(globalThis, { __MATH1_READY__: true });
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: language }));
  }, lang);
  await giveTheDeviceAVoice(page);
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  expect(await page.evaluate(() => window.__game?.enterHomeLevel('math1', 1))).toBe('entered');
  await expect(page.locator('.math1-panel .kit-step')).toBeVisible();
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
    state.hintInSight === false && 'the hint button out of sight',
  ].filter((fault): fault is string => Boolean(fault));

for (const lang of ['vi', 'en'])
  test(`the length questions fit (${lang})`, async ({ page }) => {
    await openStage(page, lang);
    const wrong: string[] = [];
    for (const [width, height] of SCREENS) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(150);
      const states = await page.evaluate(sweepSkillLevelInPage, {
        level: 'math1',
        skills: [COMPARE],
        tiers: [1, 2, 3],
        seeds: [5, 20, 23, 43],
        measureSource: measurePanelInPage.toString(),
      });
      expect(new Set(states.map(({ label }) => label)).size).toBe(12);
      for (const state of states)
        for (const fault of faultsOf(state))
          wrong.push(`${width}x${height} ${state.label} ${state.state}: ${fault} ${state.sample}`);
    }
    expect(wrong.slice(0, 20), `${wrong.length} faults`).toEqual([]);
  });

test('a centimetre of length is over 12 px on every screen', async ({ page }) => {
  await openStage(page, 'vi');
  for (const [width, height] of SCREENS) {
    await page.setViewportSize({ width, height });
    await page.evaluate((skill) => window.__levelSweep?.present(skill, 43, 3), COMPARE);
    await expect(page.locator('.math1-panel .g1-length-object').first()).toBeVisible();
    await page.waitForTimeout(100);
    const centimetre = await page.evaluate(() => {
      const svg = document.querySelector('.math1-panel .numberfort-scene > svg');
      const object = document.querySelector('.math1-panel .g1-length-object');
      if (!svg || !object) return 0;
      const box = svg.getBoundingClientRect();
      const viewBox = (svg as SVGSVGElement).viewBox.baseVal;
      const scale = Math.min(box.width / viewBox.width, box.height / viewBox.height);
      const drawn =
        Number(object.getAttribute('data-right')) - Number(object.getAttribute('data-left'));
      const length = drawn / 24;
      return (drawn / length) * scale;
    });
    expect(centimetre, `${width}x${height}`).toBeGreaterThanOrEqual(12);
  }
});
