// The numbers and words drawn inside a question picture are part of the
// question: on a phone they must stay readable — at least 11 px held
// sideways (667x375), at least 12 px held upright (375x667) — and clean:
// no label cut by the picture's edge, no two labels closer than 3 px or
// on top of each other, no label lying on a drawn stroke. Every question
// of the six step-card levels, in every state, both languages, through
// the level's own controller.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { measurePanelInPage, sweepSkillLevelInPage } from './level-states-sweep-drive';
import { measurePictureLabelsInPage } from './picture-label-faults';
import { openLevel, STEP_CARD_LEVELS } from './phone-sideways-panel-faults';

test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'one touch project is enough');
});

const FRAMES = [
  { width: 667, height: 375, least: 11 },
  { width: 375, height: 667, least: 12 },
] as const;

// A picture that cannot reach the floor and stay clean keeps the largest
// clean size instead, named here with that size.
const CLEAN_MAX: Record<string, number> = {};

for (const level of STEP_CARD_LEVELS)
  test(`${level}: picture labels stay readable and clear on a phone`, async ({ page }) => {
    const wrong: string[] = [];
    for (const lang of ['vi', 'en'] as const) {
      await openLevel(page, level, lang);
      for (const { width, height, least } of FRAMES) {
        await page.setViewportSize({ width, height });
        const states = await page.evaluate(sweepSkillLevelInPage, {
          level,
          tiers: [1, 2, 3],
          seeds: [1, 2],
          measureSource: `(level) => ({ ...(${measurePanelInPage.toString()})(level), ...(${measurePictureLabelsInPage.toString()})(level) })`,
        });
        expect(states.length, 'states looked at').toBeGreaterThan(100);
        type Seen = {
          text: number;
          pic: number;
          faults: number;
          sample: string;
          state: string;
        };
        const bySkill = new Map<string, Seen>();
        for (const state of states as (typeof states)[number] &
          ReturnType<typeof measurePictureLabelsInPage>[]) {
          if (!state.picText) continue;
          const skill = state.label.split(' t')[0] ?? state.label;
          const faults =
            state.picLabelOverlaps +
            state.picLabelClipped +
            state.picLabelNear +
            state.picLabelOnStroke;
          const seen = bySkill.get(skill);
          if (!seen) {
            bySkill.set(skill, {
              text: state.picText,
              pic: state.pic,
              faults,
              sample: state.picLabelSample,
              state: state.state,
            });
          } else {
            if (state.picText < seen.text) {
              seen.text = state.picText;
              seen.state = state.state;
            }
            seen.pic = Math.max(seen.pic, state.pic);
            if (faults > seen.faults) {
              seen.faults = faults;
              seen.sample = state.picLabelSample;
            }
          }
        }
        for (const [skill, seen] of bySkill) {
          const floor = CLEAN_MAX[`${width}x${height} ${skill}`] ?? least;
          if (seen.text < floor)
            wrong.push(
              `${lang} ${width}x${height} ${skill} ${seen.state}: picture text ${seen.text}px pic ${seen.pic}px`,
            );
          if (seen.faults)
            wrong.push(
              `${lang} ${width}x${height} ${skill}: ${seen.faults} label faults ${seen.sample}`,
            );
        }
      }
    }
    expect(wrong).toEqual([]);
  });
