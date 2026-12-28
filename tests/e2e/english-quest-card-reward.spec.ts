// The bridge quest card's reward line in English: it used to keep the template's
// Vietnamese "+10 XP / câu" because the bridge branch never rewrote it.
import { test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'one frame is enough');
});

for (const [lang, reward] of [
  ['vi', '+10 XP / câu'],
  ['en', '+10 XP / answer'],
] as const)
  test(`the bridge quest card pays in ${lang}`, async ({ page }) => {
    await page.addInitScript(
      (chosen) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: chosen })),
      lang,
    );
    await startPlaying(page);
    await expect(page.locator('#quest-card .reward')).toContainText(reward);
  });
