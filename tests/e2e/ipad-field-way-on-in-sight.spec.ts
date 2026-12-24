// The field on an iPad with Safari's bars: a round solved with a hint still open is the tallest
// the panel gets. The button to the next plot reached below its edge.
import { test } from '@playwright/test';
import { enterFieldWithLongPlots, fieldState as state, typeNumber } from './field-long-plots';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'the frames are set by the test itself');
});

const FRAMES = [
  { width: 768, height: 950 },
  { width: 810, height: 1006 },
  { width: 1133, height: 670 },
  { width: 1133, height: 637 },
  { width: 1024, height: 661 },
];

for (const lang of ['vi', 'en'] as const)
  for (const { name, stage } of [
    { name: 'the missing number is found', stage: 3 },
    { name: 'the two sums are found', stage: 2 },
  ])
    test(`iPad, ${lang}: the way on is in sight once ${name}`, async ({ page }) => {
      await page.addInitScript((l) => {
        localStorage.setItem('math3d.settings', JSON.stringify({ lang: l }));
      }, lang);
      await enterFieldWithLongPlots(page, stage);
      await expect.poll(async () => (await state(page))?.phase).toBe('answer');
      const { answer, correctOptions } = (await state(page)) ?? {};
      await page.locator('.field-tools button').nth(1).tap();
      if (stage === 3) await typeNumber(page, answer);
      else {
        for (const id of correctOptions ?? [])
          await page.locator(`.field-answers .answer[data-option="${id}"]`).tap();
        await page.locator('.field-equations > .primary').tap();
      }
      await expect(page.locator('.field-next')).toBeVisible();
      for (const frame of FRAMES) {
        await page.setViewportSize(frame);
        const seen = await page.evaluate(() => {
          const panel = document.querySelector('.field-panel') as HTMLElement;
          const box = (el: Element | null) => (el as HTMLElement).getBoundingClientRect();
          const next = box(panel.querySelector('.field-next'));
          return {
            scrolls: panel.scrollHeight - panel.clientHeight,
            below: next.bottom - Math.min(box(panel).bottom, innerHeight),
            hint: !(panel.querySelector('.field-hint') as HTMLElement).hidden,
          };
        });
        const at = `${frame.width}x${frame.height}`;
        expect(seen.hint, `${at}: the hint is still open`).toBe(true);
        expect(seen.scrolls, at).toBeLessThanOrEqual(1);
        expect(seen.below, at).toBeLessThanOrEqual(0);
      }
    });
