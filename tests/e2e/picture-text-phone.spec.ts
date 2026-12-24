// The numbers and words drawn inside a question picture are part of the
// question: on a phone they must stay readable — at least 10 px
// on screen, or the largest clean size a crowded picture allows — and clean:
// no label cut by the picture's edge, no two labels closer than 3 px or
// on top of each other, no label lying on a drawn stroke. Every question
// of the six step-card levels, in every state, both languages, through
// the level's own controller.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { measurePanelInPage, sweepSkillLevelInPage } from './level-states-sweep-drive';
import { openLevel, STEP_CARD_LEVELS } from './phone-sideways-panel-faults';
import { measurePictureLabelsInPage } from './picture-label-faults';

test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'one touch project is enough');
});

const FRAMES = [
  { width: 667, height: 375, least: 10 },
  { width: 375, height: 667, least: 10 },
  { width: 375, height: 553, least: 10 },
  { width: 360, height: 640, least: 10 },
  { width: 390, height: 664, least: 10 },
] as const;

// A picture that cannot reach the floor and stay clean keeps the largest
// clean size instead, named here with that size.
const CLEAN_MAX: Record<string, number> = {
  '360x640 add-sub-column': 10.8,
  '360x640 clock-elapsed-minutes': 10.1,
  '360x640 clock-read-5min': 10.1,
  '360x640 clock-read-hour-half': 10.1,
  '360x640 clock-read-minute': 10.1,
  '360x640 clock-sang-chieu-24h': 10.1,
  '360x640 meas-area-rect': 8.4,
  '360x640 meas-len-add-sub': 10.6,
  '360x640 meas-len-choose-unit': 10.6,
  '360x640 meas-len-compare': 10.6,
  '360x640 meas-len-convert': 10.6,
  '360x640 meas-len-convert-far': 10.6,
  '360x640 meas-len-ladder': 10.6,
  '360x640 meas-len-mixed': 10.6,
  '360x640 meas-len-order': 10.6,
  '360x640 meas-ml': 11.6,
  '360x640 meas-ml-calc': 11.6,
  '360x640 meas-mm-convert': 8.2,
  '360x640 meas-perimeter-rect': 10.1,
  '360x640 meas-ruler-read': 8.2,
  '360x640 meas-temperature': 9.9,
  '360x640 meas-temperature-compare': 9.7,
  '360x640 num-place-value-10000': 8.6,
  '360x640 roman-clock-hour': 8.2,
  '360x640 table-fill-missing': 10.0,
  '360x640 table-max-min': 10.0,
  '360x640 table-read': 10.0,
  '360x640 table-sums': 10.0,
  '375x553 add-sub-column': 10.2,
  '375x553 calendar-days-between': 6.8,
  '375x553 calendar-weekday': 6.8,
  '375x553 clock-elapsed-minutes': 6.0,
  '375x553 clock-read-5min': 6.0,
  '375x553 clock-read-hour-half': 6.0,
  '375x553 clock-read-minute': 6.0,
  '375x553 clock-sang-chieu-24h': 6.0,
  '375x553 meas-area-rect': 5.1,
  '375x553 meas-area-square': 8.2,
  '375x553 meas-gram': 10.9,
  '375x553 meas-gram-calc': 10.9,
  '375x553 meas-len-add-sub': 10.4,
  '375x553 meas-len-choose-unit': 10.4,
  '375x553 meas-len-compare': 10.4,
  '375x553 meas-len-convert': 10.4,
  '375x553 meas-len-convert-far': 10.4,
  '375x553 meas-len-ladder': 10.4,
  '375x553 meas-len-mixed': 10.4,
  '375x553 meas-len-order': 10.4,
  '375x553 meas-ml': 8.5,
  '375x553 meas-ml-calc': 8.5,
  '375x553 meas-mm-convert': 6.0,
  '375x553 meas-perimeter-polygon': 7.4,
  '375x553 meas-perimeter-rect': 7.8,
  '375x553 meas-perimeter-square': 8.7,
  '375x553 meas-ruler-read': 6.0,
  '375x553 meas-temperature': 7.4,
  '375x553 meas-temperature-compare': 6.4,
  '375x553 meas-wp-fence': 9.1,
  '375x553 money-pick-notes': 8.2,
  '375x553 money-total-notes': 10.4,
  '375x553 num-place-value-1000': 8.9,
  '375x553 num-place-value-10000': 5.5,
  '375x553 num-sequence-1000': 10.8,
  '375x553 roman-clock-hour': 5.0,
  '375x553 table-fill-missing': 7.5,
  '375x553 table-max-min': 10.5,
  '375x553 table-read': 10.0,
  '375x553 table-sums': 10.0,
  '375x667 add-sub-column': 11.4,
  '375x667 clock-elapsed-minutes': 10.1,
  '375x667 clock-read-5min': 10.1,
  '375x667 clock-read-hour-half': 10.1,
  '375x667 clock-read-minute': 10.1,
  '375x667 clock-sang-chieu-24h': 10.1,
  '375x667 meas-area-rect': 9.5,
  '375x667 meas-len-add-sub': 10.6,
  '375x667 meas-len-choose-unit': 10.6,
  '375x667 meas-len-compare': 10.6,
  '375x667 meas-len-convert': 10.6,
  '375x667 meas-len-convert-far': 10.6,
  '375x667 meas-len-ladder': 10.6,
  '375x667 meas-len-mixed': 10.6,
  '375x667 meas-len-order': 10.6,
  '375x667 meas-ml': 11.6,
  '375x667 meas-ml-calc': 11.6,
  '375x667 meas-mm-convert': 8.2,
  '375x667 meas-ruler-read': 8.2,
  '375x667 meas-temperature': 9.9,
  '375x667 meas-temperature-compare': 9.9,
  '375x667 roman-clock-hour': 8.2,
  '375x667 table-fill-missing': 10.5,
  '375x667 table-max-min': 10.5,
  '375x667 table-read': 10.5,
  '375x667 table-sums': 10.5,
  '390x664 clock-elapsed-minutes': 10.1,
  '390x664 clock-read-5min': 10.1,
  '390x664 clock-read-hour-half': 10.1,
  '390x664 clock-read-minute': 10.1,
  '390x664 clock-sang-chieu-24h': 10.1,
  '390x664 meas-area-rect': 8.6,
  '390x664 meas-len-add-sub': 10.6,
  '390x664 meas-len-choose-unit': 10.6,
  '390x664 meas-len-compare': 10.6,
  '390x664 meas-len-convert': 10.6,
  '390x664 meas-len-convert-far': 10.6,
  '390x664 meas-len-ladder': 10.6,
  '390x664 meas-len-mixed': 10.6,
  '390x664 meas-len-order': 10.6,
  '390x664 meas-ml': 11.6,
  '390x664 meas-ml-calc': 11.6,
  '390x664 meas-mm-convert': 8.2,
  '390x664 meas-ruler-read': 8.2,
  '390x664 meas-temperature': 9.9,
  '390x664 meas-temperature-compare': 9.9,
  '390x664 roman-clock-hour': 8.2,
  '390x664 table-fill-missing': 10.9,
  '390x664 table-max-min': 10.9,
  '390x664 table-read': 10.9,
  '390x664 table-sums': 10.9,
  '667x375 add-sub-column': 7.0,
  '667x375 calendar-days-between': 10.7,
  '667x375 calendar-weekday': 10.7,
  '667x375 clock-elapsed-minutes': 8.2,
  '667x375 clock-read-5min': 10.2,
  '667x375 clock-read-minute': 9.4,
  '667x375 clock-sang-chieu-24h': 10.6,
  '667x375 meas-gram': 8.0,
  '667x375 meas-gram-calc': 8.0,
  '667x375 meas-len-add-sub': 8.1,
  '667x375 meas-len-choose-unit': 8.1,
  '667x375 meas-len-compare': 8.1,
  '667x375 meas-len-convert': 8.1,
  '667x375 meas-len-convert-far': 8.1,
  '667x375 meas-len-ladder': 8.1,
  '667x375 meas-len-mixed': 8.1,
  '667x375 meas-len-order': 8.1,
  '667x375 meas-ml': 7.8,
  '667x375 meas-ml-calc': 7.8,
  '667x375 meas-mm-convert': 6.2,
  '667x375 meas-ruler-read': 6.2,
  '667x375 meas-temperature-compare': 7.8,
  '667x375 meas-wp-fence': 9.7,
  '667x375 money-pick-notes': 9.5,
  '667x375 money-total-notes': 9.7,
  '667x375 num-place-value-1000': 8.8,
  '667x375 num-place-value-10000': 8.8,
  '667x375 num-sequence-1000': 9.7,
  '667x375 roman-clock-hour': 7.7,
  '667x375 table-fill-missing': 7.2,
  '667x375 table-max-min': 7.2,
  '667x375 table-read': 7.2,
  '667x375 table-sums': 7.2,
};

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
        for (const state of states as ((typeof states)[number] &
          ReturnType<typeof measurePictureLabelsInPage>)[]) {
          if (!state.picText) continue;
          const skill = state.label.split(' t')[0] ?? state.label;
          const faults =
            state.picLabelOverlaps +
            state.picLabelClipped +
            state.picLabelNear +
            state.picLabelOnStroke +
            state.picLabelCharOverlaps +
            state.picLabelBelowMain;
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
