// The third hint counts on from row to row and writes a number beside every row. The child reads
// them off the field, so each of them has to be there, whole, beside the row it counts and off the
// plants: on small phones and on iPads, zoomed in or not, with the plot turned or not. Zoomed in on
// an iPad they had left the screen, and a turn of the plot took them away while the hint went on
// about the rows of before.
import { type Page, test } from '@playwright/test';
import { enterFieldWithLongPlots, fieldState as state } from './field-long-plots';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const PHONES = [
  { width: 375, height: 553 },
  { width: 390, height: 664 },
  { width: 667, height: 331 },
  { width: 740, height: 360 },
];
const IPADS = [
  { width: 1024, height: 694 },
  { width: 1024, height: 768 },
  { width: 1194, height: 834 },
];

/** What is wrong with the number of every row that is in sight. */
const faults = (page: Page, zoomedIn: boolean) =>
  page.evaluate((zoomed) => {
    const field = window.__field;
    const boxOf = (name: string) => document.querySelector(name)?.getBoundingClientRect();
    const [panel, guide] = [boxOf('.field-panel'), boxOf('.field-speech')];
    if (!field || !panel || !guide) return ['the field is not there'];
    const below = panel.width > innerWidth * 0.6;
    const [end, side] = below ? [panel.top, innerWidth] : [innerHeight, panel.left];
    const numbers = [...document.querySelectorAll<HTMLElement>('.field-label--skip')].map(
      (node) => ({
        text: node.textContent,
        hidden: node.hidden,
        box: node.getBoundingClientRect(),
      }),
    );
    const { rows } = field.state();
    const first = Array.from({ length: rows }, (_, row) => field.point(field.cellId(row, 0)));
    const gap = (first[1]?.y ?? 0) - (first[0]?.y ?? 0);
    return first.flatMap((plant, row) => {
      // A row behind a card needs no number: the child cannot count its plants either.
      if (!plant || plant.y < guide.bottom + 10 || plant.y > end - 4) return [];
      const number = numbers[row];
      if (!number || number.hidden) return [`row ${row + 1} has no number`];
      const { text, box } = number;
      const wrong: string[] = [];
      if (box.left < -1 || box.right > side + 1) wrong.push(`${text} is cut off`);
      if (Math.abs((box.top + box.bottom) / 2 - plant.y) > gap)
        wrong.push(`${text} is off its row`);
      // Zoomed in, a row starts at the edge of the screen or outside it, and its number there too.
      if (!zoomed && box.right > plant.x) wrong.push(`${text} lies on its plants`);
      for (const other of numbers.slice(row + 1)) {
        const wide = Math.min(box.right, other.box.right) - Math.max(box.left, other.box.left);
        const high = Math.min(box.bottom, other.box.bottom) - Math.max(box.top, other.box.top);
        if (!other.hidden && wide > 1 && high > 1) wrong.push(`${text} lies on ${other.text}`);
      }
      return wrong;
    });
  }, zoomedIn);

for (const { on, project, frames } of [
  { on: 'small phones', project: 'mobile-pixel', frames: PHONES },
  { on: 'iPads held sideways', project: 'tablet-landscape', frames: IPADS },
])
  test(`the numbers beside the rows are of use on ${on}, zoomed in and turned as well`, async ({
    page,
  }, info) => {
    test.skip(info.project.name !== project, 'the frames are set by the test itself');
    await enterFieldWithLongPlots(page, 2);
    await expect.poll(async () => (await state(page))?.phase).toBe('answer');
    const [turn, hint] = [0, 1].map((i) => page.locator('.field-tools button').nth(i));
    const zoom = page.locator('.level-zoom');
    for (const _rung of [1, 2, 3]) await hint?.tap();
    for (const lies of ['as planted', 'turned']) {
      const { rows = 0, cols = 0 } = (await state(page)) ?? {};
      const steps = Array.from({ length: rows - 1 }, (_, row) => (row + 1) * cols);
      await expect(page.locator('.field-hint')).toContainText(`${steps.join(', ')}…`);
      await expect(page.locator('.field-label--skip')).toHaveText([...steps.map(String), '?']);
      for (const { width, height } of frames) {
        await page.setViewportSize({ width, height });
        const at = `${width}x${height}, ${lies}`;
        await expect.poll(() => faults(page, false), at).toEqual([]);
        for (const times of [1, 2, 3]) {
          await zoom.locator('.level-zoom__in').tap();
          await expect
            .poll(() => faults(page, true), `${at}, zoomed in ${times} times`)
            .toEqual([]);
        }
        for (const _step of [1, 2, 3]) await zoom.locator('.level-zoom__out').tap();
      }
      if (lies === 'turned') continue;
      await turn?.tap();
      await expect.poll(async () => (await state(page))?.rows).toBe(cols);
    }
  });
