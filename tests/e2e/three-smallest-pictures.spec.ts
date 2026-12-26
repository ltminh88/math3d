// The three pictures whose words were smallest on a phone: their labels
// reach 9 px on screen, stay clear of each other and of the drawn strokes,
// and the question still fits without scrolling in every state.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { measurePanelInPage, sweepSkillLevelInPage } from './level-states-sweep-drive';
import { openLevel } from './phone-sideways-panel-faults';
import { measurePictureLabelsInPage, sizePictureLabelsInPage } from './picture-label-faults';

test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'one touch project is enough');
});

const CASES = [
  { level: 'numberfort', skill: 'num-place-value-10000', width: 375, height: 553 },
  { level: 'workshop', skill: 'meas-mm-convert', width: 667, height: 375 },
  { level: 'workshop', skill: 'meas-perimeter-polygon', width: 375, height: 553 },
] as const;

for (const { level, skill, width, height } of CASES)
  test(`${skill}: picture words reach 9px at ${width}x${height}`, async ({ page }) => {
    const wrong: string[] = [];
    let least = Infinity;
    let leastAt = '';
    let statesSeen = 0;
    for (const lang of ['vi', 'en'] as const) {
      await openLevel(page, level, lang);
      await page.setViewportSize({ width, height });
      const states = await page.evaluate(sweepSkillLevelInPage, {
        level,
        tiers: [1, 2, 3],
        seeds: [1, 2],
        measureSource: `(level) => {
          (${sizePictureLabelsInPage.toString()})(level);
          return {
            ...(${measurePanelInPage.toString()})(level),
            ...(${measurePictureLabelsInPage.toString()})(level),
          };
        }`,
      });
      for (const state of states as ((typeof states)[number] &
        ReturnType<typeof measurePictureLabelsInPage>)[]) {
        if (!state.label.startsWith(`${skill} `) && state.label !== skill) continue;
        statesSeen += 1;
        if (state.scrollY > 1 || state.scrollX > 1)
          wrong.push(
            `${lang} ${state.label} ${state.state}: scrolls ${state.scrollY}/${state.scrollX}px`,
          );
        if (!state.picText) continue;
        if (state.picText < least) {
          least = state.picText;
          leastAt = `${lang} ${state.label} ${state.state} pic ${state.pic}`;
        }
        const faults =
          state.picLabelOverlaps +
          state.picLabelClipped +
          state.picLabelNear +
          state.picLabelOnStroke +
          state.picLabelCharOverlaps +
          state.picLabelBelowMain;
        if (faults)
          wrong.push(
            `${lang} ${state.label} ${state.state}: ${faults} label faults ${state.picLabelSample}`,
          );
      }
    }
    console.log(
      `${skill} at ${width}x${height}: smallest picture word ${least}px at ${leastAt}, ${statesSeen} states`,
    );
    expect(statesSeen, 'states of the skill looked at').toBeGreaterThan(10);
    expect(leastAt, 'a picture with words was seen').not.toBe('');
    if (least < 9) wrong.push(`smallest picture word ${least}px, under 9px`);
    expect(wrong, wrong.join('\n')).toEqual([]);
  });
