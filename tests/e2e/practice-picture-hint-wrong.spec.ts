import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { questionStates } from './practice-question-states';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'frames are set by hand');
});

// Crowded pictures whose labels cap below 10 px to stay clear, with the
// smallest clean size measured at that frame.
const CLEAN_MAX: Record<string, number> = {
  '568x320 calendar-days-between': 7.8,
  '568x320 calendar-weekday': 9.4,
  '568x320 clock-elapsed-minutes': 8.0,
  '568x320 clock-read-minute': 8.0,
  '568x320 geo-solid-parts': 9.7,
  '568x320 meas-temperature-compare': 9.6,
  '568x320 roman-clock-hour': 9.6,
  '568x320 table-facts-compare': 8.5,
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
    const states = await questionStates(page, 'with a picture');
    expect(states.length).toBeGreaterThan(500);
    const wrong: string[] = [];
    const bySkill = new Map<string, (typeof states)[number]>();
    for (const state of states) {
      const skill = state.name.split(' ')[0] as string;
      const seen = bySkill.get(skill);
      if (!seen || state.smallestLabel < seen.smallestLabel) bySkill.set(skill, state);
      if (state.labelFaults)
        wrong.push(`${state.name}: ${state.labelFaults} label faults ${state.labelSample}`);
    }
    for (const state of bySkill.values())
      if (state.smallestLabel < (CLEAN_MAX[`${frame.width}x${frame.height} ${state.name.split(' ')[0]}`] ?? 9.9))
        wrong.push(`${state.name}: smallest label ${state.smallestLabel.toFixed(1)}px`);
    expect([...new Set(wrong.map((w) => w.replace(/step \d+[^:]*/, 'step')))].slice(0, 60)).toEqual([]);
  });
