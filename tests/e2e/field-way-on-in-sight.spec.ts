// A solved round of the field on a small phone held sideways: the button to the next plot stood
// below a question, two buttons and a remark, and with that below the edge of the panel. It has to
// be in sight at once, with every hint open, and so have the sums the child chose from.
import { type Page, test } from '@playwright/test';
import { enterFieldWithLongPlots, fieldState as state, typeNumber } from './field-long-plots';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the frames are set by the test itself');
});

/** Small phones held sideways, and how far their panel may scroll with three hints open. */
const FRAMES = [
  { width: 568, height: 320, scroll: 45 },
  { width: 640, height: 360, scroll: 12 },
  { width: 667, height: 331, scroll: 12 },
];

/** Parts of the panel that stick out of it or of the screen. */
const cutOff = (page: Page, parts: string) =>
  page.evaluate((selector) => {
    const panel = document.querySelector('.field-panel')?.getBoundingClientRect();
    return [...document.querySelectorAll<HTMLElement>(`.field-panel ${selector}`)].flatMap(
      (part) => {
        const { left, right, top, bottom } = part.getBoundingClientRect();
        const whole =
          panel &&
          left >= panel.left &&
          right <= panel.right - 4 &&
          top >= panel.top &&
          bottom <= Math.min(panel.bottom, innerHeight);
        return whole ? [] : [part.textContent];
      },
    );
  }, parts);

for (const lang of ['vi', 'en'])
  for (const { name, stage } of [
    { name: 'the missing number is found', stage: 3 },
    { name: 'the two sums are found', stage: 2 },
  ])
    test(`a phone held sideways, ${lang}: the way on is in sight once ${name}`, async ({
      page,
    }) => {
      await page.addInitScript((l) => {
        localStorage.setItem('math3d.settings', JSON.stringify({ lang: l }));
      }, lang);
      await enterFieldWithLongPlots(page, stage);
      await expect.poll(async () => (await state(page))?.phase).toBe('answer');
      const { answer, correctOptions } = (await state(page)) ?? {};
      const sums = page.locator('.field-answers .answer');
      if (stage === 2)
        for (const { width, height } of FRAMES) {
          await page.setViewportSize({ width, height });
          await expect(sums).toHaveCount(4);
          await expect.poll(() => cutOff(page, '.answer'), `${width}x${height}`).toEqual([]);
        }
      for (const _hint of [1, 2, 3]) await page.locator('.field-tools button').nth(1).tap();
      if (stage === 3) await typeNumber(page, answer);
      else {
        for (const id of correctOptions ?? [])
          await page.locator(`.field-answers .answer[data-option="${id}"]`).tap();
        await page.locator('.field-equations > .primary').tap();
      }
      await expect(page.locator('.field-next')).toBeVisible();
      for (const { width, height, scroll } of FRAMES) {
        await page.setViewportSize({ width, height });
        const frame = `${width}x${height}`;
        await expect.poll(() => cutOff(page, '.field-next, .answer'), frame).toEqual([]);
        const over = await page
          .locator('.field-panel')
          .evaluate((panel) => panel.scrollHeight - panel.clientHeight);
        expect(over, `${frame} scrolls`).toBeLessThanOrEqual(scroll);
      }
    });
