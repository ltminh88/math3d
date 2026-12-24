// The numbers and words drawn in a practice picture belong to the question, and the picture is
// smallest when a wrong answer and every hint stand under it. Even then they must be readable, at
// least 10 px on the screen or the largest clean size a crowded picture allows, and clean: not cut,
// not on one another, not on a drawn line.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { measurePictureLabelsInPage } from './picture-label-faults';
import { walkPracticeQuestions } from './practice-question-walk';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'frames are set by hand');
});

interface PictureLabels {
  /** Smallest number or word in the picture, px; 99 when it has none. */
  smallest: number;
  faults: number;
  sample: string;
}

/** Measures the picture in the dialog, and only again when it looks different. */
const LABELS_OF_THE_PICTURE = `(() => {
  const known = new Map();
  let last = null;
  let lastSize = '';
  return async () => {
    const picture = document.querySelector('#dialog-content .daily-scene svg');
    if (!picture) throw new Error('no picture');
    const { width, height } = picture.getBoundingClientRect();
    const size = width.toFixed(1) + 'x' + height.toFixed(1);
    // The labels follow the size of the picture before the next paint: an observer that starts now
    // hears of it after the picture's own one.
    if (picture !== last || size !== lastSize)
      await new Promise((resolve) => {
        const observer = new ResizeObserver(() => {
          observer.disconnect();
          resolve();
        });
        observer.observe(document.body);
      });
    last = picture;
    lastSize = size;
    const key = size + picture.outerHTML;
    if (!known.has(key)) {
      const sizes = [...picture.querySelectorAll('text')]
        .filter((label) => label.textContent.trim())
        .map((label) => {
          const drawn = label.getScreenCTM();
          return parseFloat(getComputedStyle(label).fontSize) * Math.hypot(drawn.a, drawn.b);
        });
      const found = (${measurePictureLabelsInPage.toString()})('dialog');
      known.set(key, {
        smallest: Math.min(99, ...sizes),
        faults:
          found.picLabelOverlaps +
          found.picLabelClipped +
          found.picLabelNear +
          found.picLabelOnStroke +
          found.picLabelCharOverlaps +
          found.picLabelBelowMain,
        sample: found.picLabelSample,
      });
    }
    return known.get(key);
  };
})()`;

// Crowded pictures whose labels cap below 10 px to stay clear, with the
// smallest clean size measured at that frame.
const CLEAN_MAX: Record<string, number> = {
  '375x553 geo-count-right-angles': 9.7,
  '375x553 geo-right-angle': 9.7,
  '375x553 meas-ruler-read': 9.6,
  '375x553 geo-solid-identify': 9.4,
  '375x553 geo-solid-parts': 8.1,
  '375x553 meas-temperature-compare': 8.9,
  '375x553 meas-area-rect': 9.3,
  '375x553 meas-area-square': 9.3,
  '740x360 geo-solid-parts': 9.5,
  '667x331 calendar-days-between': 7.8,
  '667x331 calendar-weekday': 9.4,
  '667x331 clock-elapsed-minutes': 8.0,
  '667x331 clock-read-minute': 8.0,
  '667x331 geo-solid-parts': 7.5,
  '667x331 meas-temperature-compare': 9.6,
  '667x331 roman-clock-hour': 9.6,
  '667x331 table-facts-compare': 8.5,
  '568x320 calendar-days-between': 6.1,
  '568x320 calendar-weekday': 7.5,
  '568x320 clock-elapsed-minutes': 5.7,
  '568x320 clock-read-5min': 7.7,
  '568x320 clock-read-minute': 6.5,
  '568x320 clock-sang-chieu-24h': 7.7,
  '568x320 money-pick-notes': 8.9,
  '568x320 money-total-notes': 8.9,
  '568x320 table-fill-missing': 8.9,
  '568x320 table-max-min': 8.9,
  '568x320 table-read': 8.9,
  '568x320 table-sums': 8.9,
  '568x320 geo-circle-parts': 9.6,
  '568x320 geo-radius-diameter': 9.6,
  '568x320 geo-right-angle': 7.7,
  '568x320 add-sub-column': 8.4,
  '568x320 geo-solid-identify': 7.2,
  '568x320 geo-solid-parts': 7.2,
  '568x320 meas-area-equal': 8.7,
  '568x320 meas-area-rect': 9.7,
  '568x320 meas-area-square': 9.7,
  '568x320 num-place-value-1000': 8.9,
  '568x320 num-place-value-10000': 8.9,
  '568x320 meas-mm-convert': 8.1,
  '568x320 meas-ruler-read': 6.5,
  '568x320 meas-temperature': 9.3,
  '568x320 meas-temperature-compare': 7.5,
  '568x320 roman-clock-hour': 7.7,
  '568x320 table-facts-compare': 6.9,
};

for (const frame of [
  { width: 360, height: 640 },
  { width: 375, height: 553 },
  { width: 390, height: 664 },
  { width: 667, height: 331 },
  { width: 740, height: 360 },
  { width: 568, height: 320 },
  { width: 1180, height: 820 },
])
  test(`practice picture labels stay readable and clear at ${frame.width}x${frame.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(frame);
    await openAs(page, GRADE3_NAME);
    await page.evaluate(() => window.__game?.openPracticeItem('time-set-clock', 1, 1));
    await waitDialogSettled(page);
    const states = await walkPracticeQuestions<PictureLabels>(
      page,
      'with a picture',
      LABELS_OF_THE_PICTURE,
    );
    expect(states.length).toBeGreaterThan(500);
    const wrong: string[] = [];
    const bySkill = new Map<string, (typeof states)[number]>();
    for (const state of states) {
      const skill = state.name.split(' ')[0] as string;
      const seen = bySkill.get(skill);
      if (!seen || state.smallest < seen.smallest) bySkill.set(skill, state);
      if (state.faults) wrong.push(`${state.name}: ${state.faults} label faults ${state.sample}`);
    }
    for (const [skill, state] of bySkill)
      if (state.smallest < (CLEAN_MAX[`${frame.width}x${frame.height} ${skill}`] ?? 9.9))
        wrong.push(`${state.name}: smallest label ${state.smallest.toFixed(1)}px`);
    expect([...new Set(wrong.map((w) => w.replace(/step \d+[^:]*/, 'step')))].slice(0, 60)).toEqual(
      [],
    );
  });
