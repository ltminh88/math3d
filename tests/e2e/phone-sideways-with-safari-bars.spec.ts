// Phones held sideways while Safari shows its bars: 325-343 px of height are left, and the notch
// takes 47-50 px on either side. That is how a phone shows the game until it is put on the home
// screen, so every question of the six levels that ask through a step card has to fit there too.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { openLevel, panelFaults, STEP_CARD_LEVELS } from './phone-sideways-panel-faults';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'one touch project is enough');
});

/** How far the fullest state of a level, a remark and a hint open under its last question, may
 *  reach below the edge of the lowest phone, in px. English takes a line more. */
const ROOM = {
  vi: { garden: 20, cave: 8, market: 8, numberfort: 20, valley: 40, workshop: 34 },
  en: { garden: 20, cave: 34, market: 28, numberfort: 64, valley: 24, workshop: 48 },
} as const;

for (const lang of ['vi', 'en'] as const)
  for (const level of STEP_CARD_LEVELS)
    test(`${level} (${lang}): questions fit beside the notch and Safari's bars`, async ({
      page,
    }) => {
      const room = ROOM[lang][level];
      await openLevel(page, level, lang);
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Emulation.setSafeAreaInsetsOverride', {
        insets: { left: 50, right: 50, bottom: 21 },
      });
      const faults = await panelFaults(page, level, lang, [
        { width: 844, height: 340, room: Math.max(8, room - 16) },
        // Notes to pick from, asked in English, reach 10 px below the edge there.
        { width: 812, height: 325, asked: lang === 'en' ? 12 : 4, room },
      ]);
      expect(faults).toEqual([]);
    });
