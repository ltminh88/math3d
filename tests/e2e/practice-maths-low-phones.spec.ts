// The daily-practice dialog, maths questions, on low sideways phones and
// small upright ones: every skill, asking, wrong, wrong with every hint
// open and wrong again — no key, answer or button is cut off, so the whole
// question stands on one screen, and a finger meets every key over its
// whole height: a step that fits its box says nothing about a hint that
// lies on that box.
import { test } from '@playwright/test';
import { type Reach, reachInPage } from './keys-a-finger-can-reach';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { questionStates } from './practice-question-states';
import { walkPracticeQuestions } from './practice-question-walk';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'every frame is set by hand');
});

const FRAMES = [
  { width: 667, height: 331, notch: 0 },
  { width: 740, height: 359, notch: 0 },
  { width: 844, height: 340, notch: 47 },
  { width: 812, height: 325, notch: 50 },
  { width: 375, height: 553, notch: 0 },
  { width: 360, height: 640, notch: 0 },
];

for (const frame of FRAMES) {
  test(`maths practice fits ${frame.width}x${frame.height}${frame.notch ? ' notch' : ''}`, async ({
    page,
  }) => {
    await openAs(page, GRADE3_NAME);
    await page.evaluate(() => window.__game?.openPracticeItem('num-order-1000', 1, 1));
    await waitDialogSettled(page);
    await page.setViewportSize({ width: frame.width, height: frame.height });
    if (frame.notch) {
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Emulation.setSafeAreaInsetsOverride', {
        insets: { left: frame.notch, right: frame.notch, bottom: 21 },
      });
    }
    const found: string[] = [];
    for (const asks of ['with a picture', 'in words'] as const) {
      const states = await questionStates(page, asks);
      expect(states.length, 'states looked at').toBeGreaterThan(200);
      const bad = states
        .filter((s) => s.dialog > 1 || s.stepTooTall > 0 || s.underClose > 3)
        .sort(
          (a, b) =>
            Math.max(b.dialog, b.stepTooTall, b.underClose) -
            Math.max(a.dialog, a.stepTooTall, a.underClose),
        );
      for (const s of bad.slice(0, 8))
        found.push(
          `${asks} ${s.name}: dialog scrolls ${s.dialog}px, step too tall ${s.stepTooTall}px, close button covers ${s.underClose}px of words (${bad.length}/${states.length} states)`,
        );
      const reached = await walkPracticeQuestions<Reach>(page, asks, reachInPage.toString());
      expect(reached.length, 'states reached for').toBeGreaterThan(200);
      const hidden = reached.filter(({ covered }) => covered.length > 0);
      for (const { name, covered } of hidden.slice(0, 8))
        found.push(`${asks} ${name}: ${covered[0]} (${hidden.length}/${reached.length} states)`);
    }
    expect(found, found.join('\n')).toEqual([]);
  });
}
