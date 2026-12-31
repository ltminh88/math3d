// The small windows where grade-1 maths cards once had to scroll: the exact questions that
// overflowed, in every state a child brings them to, must fit without scrolling.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { measurePanelInPage, sweepSkillLevelInPage } from './level-states-sweep-drive';
import { giveTheDeviceAVoice } from './spoken-questions';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

interface Case {
  width: number;
  height: number;
  lang: string;
  skill: string;
  tier: number;
  seed: number;
}

const CASES: Case[] = [
  { width: 360, height: 640, lang: 'en', skill: 'g1-take-some-away', tier: 2, seed: 61 },
  { width: 360, height: 640, lang: 'vi', skill: 'g1-picture-story', tier: 1, seed: 7 },
  { width: 360, height: 640, lang: 'en', skill: 'g1-picture-story', tier: 1, seed: 7 },
  { width: 360, height: 640, lang: 'vi', skill: 'g1-word-problems-100', tier: 1, seed: 1 },
  { width: 360, height: 640, lang: 'en', skill: 'g1-word-problems-100', tier: 1, seed: 1 },
  { width: 360, height: 640, lang: 'en', skill: 'g1-join-groups', tier: 2, seed: 3 },
  { width: 834, height: 600, lang: 'vi', skill: 'g1-count-to-10', tier: 2, seed: 294 },
  { width: 834, height: 600, lang: 'en', skill: 'g1-count-to-10', tier: 2, seed: 94 },
  { width: 962, height: 601, lang: 'vi', skill: 'g1-count-to-10', tier: 2, seed: 294 },
  { width: 962, height: 601, lang: 'en', skill: 'g1-count-to-10', tier: 2, seed: 94 },
  { width: 962, height: 601, lang: 'vi', skill: 'g1-word-problems-100', tier: 1, seed: 1 },
  { width: 962, height: 601, lang: 'en', skill: 'g1-word-problems-100', tier: 1, seed: 1 },
];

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
  test(`grade-1 maths fits the small windows (${lang})`, async ({ page }) => {
    await openStage(page, lang);
    const wrong: string[] = [];
    for (const c of CASES.filter((item) => item.lang === lang)) {
      await page.setViewportSize({ width: c.width, height: c.height });
      await page.waitForTimeout(150); // The camera and the card follow the new size.
      const states = await page.evaluate(sweepSkillLevelInPage, {
        level: 'math1',
        skills: [c.skill],
        tiers: [c.tier],
        seeds: [c.seed],
        measureSource: measurePanelInPage.toString(),
      });
      expect(states.length, `${c.skill} t${c.tier} s${c.seed}`).toBeGreaterThan(0);
      for (const state of states) {
        if (state.state.startsWith('present-error'))
          wrong.push(`${c.width}x${c.height} ${state.label} ${state.state}`);
        if (state.scrollY > 1)
          wrong.push(
            `${c.width}x${c.height} ${state.label} ${state.state}: scrolls ${state.scrollY} px`,
          );
      }
    }
    expect(wrong, `${wrong.length} scrolling states`).toEqual([]);
  });
