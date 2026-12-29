// Column sums in the garden on a notched phone held sideways (693x320, Safari's
// bars): in English a wrong answer with the hints open scrolled the panel by
// 26 px, because the long remark stood in five lines in the narrow left
// column. Every state of the skill stands in the panel without scrolling.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { measurePanelInPage, sweepSkillLevelInPage } from './level-states-sweep-drive';
import { openLevel } from './phone-sideways-panel-faults';

test.describe.configure({ timeout: SLOW_TEST_MS });
test.use({ contextOptions: { reducedMotion: 'reduce' } });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'desktop-chromium', 'the frame is set by the test itself');
});

for (const lang of ['en', 'vi'] as const)
  test(`garden column sums fit a notched low sideways phone in ${lang}`, async ({ page }) => {
    await openLevel(page, 'garden', lang);
    const cdp = await page.context().newCDPSession(page);
    await page.setViewportSize({ width: 693, height: 320 });
    await cdp.send('Emulation.setSafeAreaInsetsOverride', {
      insets: { left: 49, right: 49, bottom: 17 },
    });
    const states = await page.evaluate(sweepSkillLevelInPage, {
      level: 'garden',
      tiers: [1, 2, 3],
      seeds: [1, 2, 3],
      skills: ['add-sub-column'],
      measureSource: measurePanelInPage.toString(),
    });
    expect(states.length).toBeGreaterThan(100);
    const scrolling = states
      .filter((state) => state.scrollY > 1 || state.scrollX > 1)
      .map((state) => `${state.label} ${state.state}: ${state.scrollY}/${state.scrollX} px`);
    expect(scrolling).toEqual([]);
  });
