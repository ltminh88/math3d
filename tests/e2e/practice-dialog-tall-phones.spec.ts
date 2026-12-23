// Tall phones (over 900 px) were never measured in the practice dialog:
// every maths question, picture and words, both languages, every state.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { questionStates } from './practice-question-states';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 3 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'frames are set by hand');
});

const FRAMES = [
  { width: 412, height: 915 },
  { width: 430, height: 932 },
  { width: 440, height: 956 },
] as const;

for (const lang of ['vi', 'en'] as const)
  test(`practice dialog fits tall phones, ${lang}`, async ({ page }) => {
    await page.addInitScript(
      (chosen) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: chosen })),
      lang,
    );
    await openAs(page, GRADE3_NAME);
    await page.evaluate(() => window.__game?.openPracticeItem('meas-area-count', 1, 1));
    await waitDialogSettled(page);
    const found: string[] = [];
    for (const frame of FRAMES) {
      await page.setViewportSize(frame);
      for (const asks of ['with a picture', 'in words'] as const) {
        const states = await questionStates(page, asks);
        expect(states.length, 'states looked at').toBeGreaterThan(1000);
        const at = `${lang} ${frame.width}x${frame.height} ${asks}`;
        const checks: [string, (s: (typeof states)[number]) => number][] = [
          ['dialog scrolls', (s) => Math.max(0, s.dialog - 2)],
          ['question scrolls', (s) => Math.max(0, s.question - 2)],
          ['steps scroll', (s) => Math.max(0, s.steps - 2)],
          ['small buttons', (s) => s.smallButtons],
          ['small text', (s) => s.smallText],
          ['overlaps', (s) => s.overlaps],
          ['close covers words', (s) => Math.max(0, s.underClose - 3)],
        ];
        for (const [what, size] of checks) {
          const bad = states.filter((s) => size(s) > 0).sort((a, b) => size(b) - size(a));
          for (const s of bad.slice(0, 3))
            found.push(`${at} ${s.name}: ${what} ${size(s)} (${bad.length} states) ${s.sample}`);
        }
      }
    }
    console.log(found.join('\n') || 'tall phones clean');
    expect(found).toEqual([]);
  });
