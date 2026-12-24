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
import { measurePictureLabelsInPage, sizePictureLabelsInPage } from './picture-label-faults';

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
  '667x375 money-total-notes': 8.8,
  '360x640 meas-area-rect': 8.4,
  '360x640 meas-mm-convert': 8.2,
  '360x640 meas-ruler-read': 8.2,
  '360x640 meas-temperature-compare': 9.7,
  '360x640 num-place-value-10000': 8.6,
  '360x640 roman-clock-hour': 8.2,
  '375x553 calendar-days-between': 8.0,
  '375x553 calendar-weekday': 8.0,
  '375x553 clock-elapsed-minutes': 7.2,
  '375x553 clock-read-5min': 7.2,
  '375x553 clock-read-hour-half': 7.2,
  '375x553 clock-read-minute': 7.2,
  '375x553 clock-sang-chieu-24h': 7.2,
  '375x553 meas-area-rect': 5.1,
  '375x553 meas-area-square': 8.2,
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
  '375x553 num-place-value-1000': 8.9,
  '375x553 num-place-value-10000': 5.5,
  '375x553 roman-clock-hour': 5.0,
  '375x553 table-fill-missing': 7.5,
  '375x667 meas-area-rect': 9.5,
  '375x667 meas-mm-convert': 8.2,
  '375x667 meas-ruler-read': 8.2,
  '375x667 roman-clock-hour': 8.2,
  '390x664 meas-area-rect': 8.6,
  '390x664 meas-mm-convert': 8.2,
  '390x664 meas-ruler-read': 8.2,
  '390x664 roman-clock-hour': 8.2,
  '667x375 add-sub-column': 7.0,
  '667x375 clock-elapsed-minutes': 8.2,
  '667x375 clock-read-minute': 9.4,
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
  '667x375 num-place-value-1000': 8.4,
  '667x375 num-place-value-10000': 8.4,
  '667x375 num-sequence-1000': 9.7,
  '667x375 roman-clock-hour': 7.7,
  '667x375 table-fill-missing': 7.2,
  '667x375 table-max-min': 7.2,
  '667x375 table-read': 7.2,
  '667x375 table-sums': 7.2,
};

// The sweep below sizes the labels itself, because it never lets the page paint. So this one asks
// the game: whichever picture a level draws, by whatever way, must know how small it stands.
for (const level of STEP_CARD_LEVELS)
  test(`${level}: every picture with words in it knows how small it is drawn`, async ({ page }) => {
    await openLevel(page, level, 'vi');
    await page.setViewportSize({ width: 375, height: 553 });
    const { looked, unaware } = await page.evaluate(async (id) => {
      const sweep = window.__levelSweep;
      if (!sweep) throw new Error('no questions to choose from');
      const seen: string[] = [];
      const wrong: string[] = [];
      for (const skill of sweep.skills) {
        sweep.present(skill, 1, 2);
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
        for (const svg of document.querySelectorAll<SVGSVGElement>(`.${id}-panel svg`)) {
          if (!svg.checkVisibility() || !svg.querySelector('text')) continue;
          seen.push(skill);
          const { width, height } = svg.getBoundingClientRect();
          const box = svg.viewBox.baseVal;
          const needed = 10 / Math.min(width / box.width, height / box.height);
          const given = Number.parseFloat(svg.style.getPropertyValue('--readable'));
          if (!(Math.abs(given / needed - 1) < 0.03))
            wrong.push(`${skill}: ${given} where ${needed.toFixed(1)} is needed`);
        }
      }
      return { looked: seen.length, unaware: wrong };
    }, level);
    // The cave asks in words and the valley's shapes stand on its board.
    if (level !== 'cave' && level !== 'valley') expect(looked).toBeGreaterThan(1);
    expect(unaware).toEqual([]);
  });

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
          measureSource: `(level) => {
            (${sizePictureLabelsInPage.toString()})(level);
            return {
              ...(${measurePanelInPage.toString()})(level),
              ...(${measurePictureLabelsInPage.toString()})(level),
            };
          }`,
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
          // The market's clock and calendar grow only into free room: no hint makes the sheet scroll.
          if (level === 'market' && height > width && state.scrollY > 1)
            wrong.push(
              `${lang} ${width}x${height} ${state.label} ${state.state}: scrolls ${state.scrollY}px`,
            );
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
