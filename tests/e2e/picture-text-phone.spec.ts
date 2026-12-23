// The numbers and words drawn inside a question picture are part of the
// question: on a phone they must stay readable — at least 11 px held
// sideways (667x375), at least 12 px held upright (375x667) — and no two
// labels may lie on top of each other. Every question of the six step-card
// levels, in every state, through the level's own controller.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { measurePanelInPage, sweepSkillLevelInPage } from './level-states-sweep-drive';
import { openLevel, STEP_CARD_LEVELS } from './phone-sideways-panel-faults';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'one touch project is enough');
});

const FRAMES = [
  { width: 667, height: 375, least: 11 },
  { width: 375, height: 667, least: 12 },
] as const;

for (const level of STEP_CARD_LEVELS)
  test(`${level}: picture labels stay readable and clear on a phone`, async ({ page }) => {
    await openLevel(page, level, 'vi');
    const wrong: string[] = [];
    for (const { width, height, least } of FRAMES) {
      await page.setViewportSize({ width, height });
      const states = await page.evaluate(sweepSkillLevelInPage, {
        level,
        tiers: [1, 2, 3],
        seeds: [1],
        measureSource: measurePanelInPage.toString(),
      });
      expect(states.length, 'states looked at').toBeGreaterThan(100);
      // One line per question form: its smallest picture text and its worst
      // label crossings, over every state.
      const bySkill = new Map<string, { text: number; crossings: number; state: string }>();
      for (const state of states) {
        if (!state.picText) continue;
        const skill = state.label.split(' t')[0] ?? state.label;
        const seen = bySkill.get(skill);
        if (!seen || state.picText < seen.text)
          bySkill.set(skill, {
            text: state.picText,
            crossings: Math.max(seen?.crossings ?? 0, state.picLabelOverlaps),
            state: state.state,
          });
        else seen.crossings = Math.max(seen.crossings, state.picLabelOverlaps);
      }
      for (const [skill, seen] of bySkill) {
        if (seen.text < least)
          wrong.push(`${width}x${height} ${skill} ${seen.state}: picture text ${seen.text}px`);
        if (seen.crossings)
          wrong.push(`${width}x${height} ${skill}: ${seen.crossings} labels on top of each other`);
      }
    }
    expect(wrong).toEqual([]);
  });
