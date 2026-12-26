// On a phone up to 380 px wide the button for the day's questions showed a calendar and no words.
// That suited the crowded top bar where it once stood; under the quest card its words have room.
import { test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.describe.configure({ timeout: SLOW_TEST_MS });

const PHONES = [
  { width: 320, height: 568 },
  { width: 360, height: 640 },
  { width: 375, height: 667 },
  { width: 412, height: 839 },
];

for (const lang of ['vi', 'en'])
  test(`both practice buttons show their words on narrow phones (${lang})`, async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'mobile-pixel', 'the frames are set by the test itself');
    await page.addInitScript(
      (chosen) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: chosen })),
      lang,
    );
    await startPlaying(page);
    for (const phone of PHONES) {
      await page.setViewportSize(phone);
      for (const id of ['open-daily', 'open-lesson']) {
        const button = page.locator(`#${id}`);
        const name = (await button.getAttribute('aria-label')) ?? '';
        expect(name.length).toBeGreaterThan(5);
        await expect(button.locator('span'), `${phone.width} px`).toBeVisible();
        await expect(button.locator('span')).toHaveText(name);
        expect(
          await button.evaluate((el) => ({
            cut: el.scrollWidth > el.clientWidth,
            lines: el.querySelector('span')?.getClientRects().length,
          })),
          `${id} at ${phone.width} px`,
        ).toEqual({ cut: false, lines: 1 });
      }
    }
  });
