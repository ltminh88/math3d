import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { questionStates } from './practice-question-states';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'frames are set by hand');
});

for (const frame of [
  { width: 375, height: 553 },
  { width: 667, height: 331 },
  { width: 360, height: 640 },
])
  test(`practice picture labels stay readable wrong with every hint at ${frame.width}x${frame.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(frame);
    await openAs(page, GRADE3_NAME);
    await page.evaluate(() => window.__game?.openPracticeItem('time-set-clock', 1, 1));
    await waitDialogSettled(page);
    const states = (await questionStates(page, 'with a picture')).filter(
      (state) => state.name.includes('wrong, hint') || state.name.endsWith('wrong twice'),
    );
    expect(states.length).toBeGreaterThan(500);
    const bad = states
      .filter((state) => state.smallestLabel < 10)
      .sort((a, b) => a.smallestLabel - b.smallestLabel);
    const bySkill = new Map<string, (typeof bad)[number]>();
    for (const state of bad) {
      const skill = state.name.split(' ')[0] as string;
      if (!bySkill.has(skill)) bySkill.set(skill, state);
    }
    expect(
      [...bySkill.values()].map((state) => `${state.name}: ${state.smallestLabel.toFixed(1)}px`),
    ).toEqual([]);
  });
