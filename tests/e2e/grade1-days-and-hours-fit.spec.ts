// The longest sentences about days and hours, beside the lowest and the largest picture of grade-1
// maths. "Wednesday" on three buttons side by side, three lines of a question next to a number pad:
// nothing to scroll or cut on tablets, in shared windows and on phones, and the strip of days stays
// close to the question about it.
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

const DAYS = 'g1-days-of-the-week';
const HOURS = 'g1-hours-on-the-clock';
const SCREENS = [
  [1194, 834],
  [834, 1194],
  [795, 834],
  [748, 720],
  [561, 670],
  [412, 839],
  [375, 667],
  [360, 740],
  [844, 390],
  [780, 360],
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
    state.hintInSight === false && 'the hint button out of sight',
  ].filter((fault): fault is string => Boolean(fault));

for (const lang of ['vi', 'en'])
  test(`the longest questions about days and hours fit (${lang})`, async ({ page }) => {
    await openStage(page, lang);
    const wrong: string[] = [];
    for (const [width, height] of SCREENS) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(150); // The camera and the card follow the new size.
      const states = await page.evaluate(sweepSkillLevelInPage, {
        level: 'math1',
        skills: [DAYS, HOURS],
        tiers: [1, 2, 3],
        seeds: [5, 20, 23, 43],
        measureSource: measurePanelInPage.toString(),
      });
      expect(new Set(states.map(({ label }) => label)).size).toBe(24);
      for (const state of states)
        for (const fault of faultsOf(state))
          wrong.push(`${width}x${height} ${state.label} ${state.state}: ${fault} ${state.sample}`);
    }
    expect(wrong.slice(0, 20), `${wrong.length} faults`).toEqual([]);
  });

test('the strip of days stands right above its question', async ({ page }) => {
  await openStage(page, 'vi');
  for (const [width, height] of SCREENS) {
    await page.setViewportSize({ width, height });
    await page.evaluate((skill) => window.__levelSweep?.present(skill, 1, 2), DAYS);
    const strip = page.locator('.math1-panel .numberfort-scene > svg');
    const boxes = page.locator('.math1-panel .g1-day__box');
    await expect(boxes).toHaveCount(7);
    await page.waitForTimeout(100);
    const gap = await strip.evaluate((svg) => {
      const last = svg.querySelector('.g1-day__box')?.getBoundingClientRect().bottom ?? 0;
      const story = document.querySelector('.math1-panel .kit-step-card__story');
      return (story?.getBoundingClientRect().top ?? 0) - last;
    });
    expect(gap, `${width}x${height}`).toBeGreaterThanOrEqual(4);
    expect(gap, `${width}x${height}`).toBeLessThan(width > height ? 56 : 90);
    // On an upright tablet the card ends above the strip and leaves the castle in sight, also when
    // number keys stand on it.
    if (width > 800 && height > width * 1.2) {
      const card = await page.locator('.math1-panel').boundingBox();
      expect(card?.height, `${width}x${height}`).toBeLessThan(height * 0.6);
    }
  }
});

test('the clock to read is large on every screen', async ({ page }) => {
  await openStage(page, 'vi');
  for (const [width, height] of SCREENS) {
    await page.setViewportSize({ width, height });
    await page.evaluate((skill) => window.__levelSweep?.present(skill, 5, 1), HOURS);
    const face = page.locator('.math1-panel .g1-clock__face');
    await expect(face).toBeVisible();
    await page.waitForTimeout(100);
    const box = await face.boundingBox();
    expect(box?.width, `${width}x${height}`).toBeGreaterThanOrEqual(150);
  }
});

test('the clock to set is large, and a tap on a number brings the short hand there', async ({
  page,
}) => {
  await openStage(page, 'vi');
  for (const [width, height] of SCREENS) {
    const size = `${width}x${height}`;
    await page.setViewportSize({ width, height });
    await page.evaluate((skill) => window.__levelSweep?.present(skill, 43, 1), HOURS);
    const face = page.locator('.math1-panel .kit-clock-setter__face');
    await expect(face, size).toBeVisible();
    await page.waitForTimeout(100);
    const box = await face.boundingBox();
    if (!box) throw new Error(`no clock at ${size}`);
    expect(box.width, size).toBeGreaterThanOrEqual(Math.min(width, height) < 700 ? 200 : 330);
    const tap = (hour: number) =>
      face.click({
        position: {
          x: box.width * (0.5 + 0.38 * Math.sin((hour * Math.PI) / 6)),
          y: box.height * (0.5 - 0.38 * Math.cos((hour * Math.PI) / 6)),
        },
      });
    const shortHand = page.locator('.math1-panel .kit-clock-setter__hand--hour');
    const done = page.locator('.math1-panel .kit-clock-setter__done');
    // The question asks for 11. A wrong hour and three hints leave the clock where it is.
    for (let i = 0; i < 3; i++) await page.locator('.numberfort-hint-button').click();
    await tap(4);
    await done.click();
    await expect(page.locator('.math1-panel .feedback'), size).not.toBeEmpty();
    expect(Math.abs(((await face.boundingBox())?.y ?? 0) - box.y), size).toBeLessThan(3);
    for (const hour of [12, 11]) {
      await tap(hour);
      await expect(shortHand, size).toHaveAttribute(
        'style',
        new RegExp(`rotate\\(${(hour % 12) * 30}deg\\)`),
      );
    }
    await done.click();
    await expect(page.locator('.math1-panel .kit-step--done'), size).toContainText('11 giờ');
  }
});
