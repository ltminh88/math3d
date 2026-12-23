// Phones held sideways: every question of the six levels that ask through a step card fits its
// panel in every state a child meets it in, with nothing on top of anything else and a picture
// large enough to read.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { openLevel, panelFaults, STEP_CARD_LEVELS } from './phone-sideways-panel-faults';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'one touch project is enough');
});

const FRAMES = [
  { width: 667, height: 375 },
  { width: 740, height: 360 },
  { width: 844, height: 390 },
];

for (const lang of ['vi', 'en'])
  for (const level of STEP_CARD_LEVELS)
    test(`${level} (${lang}): no question leaves the panel on a phone held sideways`, async ({
      page,
    }) => {
      await openLevel(page, level, lang);
      expect(await panelFaults(page, level, lang, FRAMES)).toEqual([]);
    });
