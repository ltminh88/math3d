// The length questions of grade-1 maths on every screen: things lying level to compare, and
// things on a ruler to measure. Nothing scrolls or is cut, the difference between two lengths
// stays over 12 px, and the numbers on the ruler stay over 11 px without touching.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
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
const MEASURE = 'g1-measure-cm';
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
        skills: [COMPARE, MEASURE],
        tiers: [1, 2, 3],
        seeds: [5, 20, 23, 43],
        measureSource: measurePanelInPage.toString(),
      });
      expect(new Set(states.map(({ label }) => label)).size).toBe(24);
      for (const state of states)
        for (const fault of faultsOf(state))
          wrong.push(`${width}x${height} ${state.label} ${state.state}: ${fault} ${state.sample}`);
    }
    const grouped = [...new Set(wrong.map((w) => w.replace(/s\d+/, 'sN')))];
    expect(grouped.slice(0, 40), `${wrong.length} faults`).toEqual([]);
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

test('the numbers on the ruler are over 11 px and never touch', async ({ page }) => {
  await openStage(page, 'vi');
  for (const [width, height] of SCREENS) {
    await page.setViewportSize({ width, height });
    // Two rulers, the taller picture, at every size.
    await page.evaluate((skill) => window.__levelSweep?.present(skill, 1, 2), MEASURE);
    await expect(page.locator('.math1-panel .g1-ruler__number')).toHaveCount(32);
    await page.waitForTimeout(100);
    const measured = await page.evaluate(() => {
      const numbers = [...document.querySelectorAll('.math1-panel .g1-ruler__number')];
      let smallest = Number.POSITIVE_INFINITY;
      let closest = Number.POSITIVE_INFINITY;
      numbers.forEach((number, i) => {
        const matrix = (number as SVGTextElement).getScreenCTM();
        const size =
          Number.parseFloat(getComputedStyle(number).fontSize) *
          Math.hypot(matrix?.a ?? 0, matrix?.b ?? 0);
        smallest = Math.min(smallest, size);
        const next = numbers[i + 1];
        if (next && i % 16 !== 15) {
          const gap = next.getBoundingClientRect().left - number.getBoundingClientRect().right;
          closest = Math.min(closest, gap);
        }
      });
      return { smallest, closest };
    });
    expect(measured.smallest, `${width}x${height}`).toBeGreaterThanOrEqual(11);
    expect(measured.closest, `${width}x${height}`).toBeGreaterThan(0);
  }
});

test('a measured length settles with its unit', async ({ page }) => {
  await openStage(page, 'vi');
  await page.setViewportSize({ width: 375, height: 667 });
  // The comb is 15 centimetres long.
  await page.evaluate((skill) => window.__levelSweep?.present(skill, 1, 1), MEASURE);
  await expect(page.locator('.math1-panel .g1-ruler__number')).toHaveCount(16);
  for (const digit of ['1', '5'])
    await page.locator('.math1-panel .kit-pad__key', { hasText: digit }).first().click();
  await page.locator('.math1-panel .kit-pad__key--ok').click();
  await expect(page.locator('.math1-panel .kit-step--done')).toContainText('✓\u00a015 cm');
});

test('the length questions stand whole in the practice box', async ({ page }) => {
  await page.addInitScript(() => Object.assign(globalThis, { __MATH1_READY__: true }));
  await giveTheDeviceAVoice(page);
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  // Two rulers in the real practice dialog.
  await page.evaluate((skill) => window.__game?.openPracticeItem(skill, 1, 2), MEASURE);
  await waitDialogSettled(page);
  for (const [width, height] of [
    [375, 553],
    [360, 640],
    [667, 375],
    [844, 390],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(100);
    const content = page.locator('#dialog-content');
    await expect(content.locator('.g1-ruler__number')).toHaveCount(32);
    const measured = await content.evaluate((el) => {
      const numbers = [...el.querySelectorAll('.g1-ruler__number')];
      let smallest = Number.POSITIVE_INFINITY;
      let closest = Number.POSITIVE_INFINITY;
      numbers.forEach((number, i) => {
        const matrix = (number as SVGTextElement).getScreenCTM();
        smallest = Math.min(
          smallest,
          Number.parseFloat(getComputedStyle(number).fontSize) *
            Math.hypot(matrix?.a ?? 0, matrix?.b ?? 0),
        );
        const next = numbers[i + 1];
        if (next && i % 16 !== 15)
          closest = Math.min(
            closest,
            next.getBoundingClientRect().left - number.getBoundingClientRect().right,
          );
      });
      return { smallest, closest, scroll: el.scrollHeight - el.clientHeight };
    });
    expect(measured.smallest, `${width}x${height}`).toBeGreaterThanOrEqual(11);
    expect(measured.closest, `${width}x${height}`).toBeGreaterThan(0);
    expect(measured.scroll, `${width}x${height}`).toBeLessThanOrEqual(1);
  }
});
