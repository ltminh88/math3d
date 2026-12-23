// The field asks which two sums fit the plot, and after the answer the guide asks the child to turn
// it: on a low phone held upright every plant has to stay in sight above the panel for that, with
// every hint and remark open, and the button that turns the plot has to stay as well.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the frames are set by the test itself');
});

/** Small phones, most of them with Safari's bars showing. */
const FRAMES = [
  { width: 375, height: 553 },
  { width: 360, height: 640 },
  { width: 393, height: 659 },
  { width: 390, height: 664 },
  { width: 375, height: 667 },
];

const state = (page: Page) => page.evaluate(() => window.__field?.state());
const phaseIs = (page: Page, phase: string) =>
  expect.poll(async () => (await state(page))?.phase).toBe(phase);

/** Plants the first plot and answers it, which opens the round with the four sums. */
async function openSums(page: Page): Promise<void> {
  await startPlaying(page);
  await page.evaluate(() => {
    window.__game?.seedProgress({ bridgeComplete: true, completedLevels: [] });
    window.__game?.enterLevel('field' as never);
  });
  await phaseIs(page, 'planting');
  await expect(async () => {
    const [row] = await page.evaluate(() => window.__field?.openRows() ?? []);
    const at = row && (await page.evaluate((id) => window.__field?.point(id), row));
    if (at) await page.touchscreen.tap(at.x, at.y);
    expect((await state(page))?.phase).toBe('answer');
  }).toPass({ timeout: 60_000, intervals: [250] });
  for (const digit of String((await state(page))?.answer))
    await page.locator('.field-pad').getByRole('button', { name: digit, exact: true }).tap();
  await page.locator('.field-pad .kit-pad__key--ok').tap();
  await page.locator('.field-next').tap();
  await expect(page.locator('.field-equations')).toBeVisible();
  expect((await state(page))?.type).toBe('equations');
}

/** How many plants there are, and how many are cut off or lie behind a card. */
const plotIn = (page: Page) =>
  page.evaluate(() => {
    const field = window.__field;
    const cards = ['.level-leave', '.level-zoom', '.field-speech', '.field-panel'].map((name) =>
      document.querySelector(name)?.getBoundingClientRect(),
    );
    const { rows = 0, cols = 0 } = field?.state() ?? {};
    const plants = Array.from({ length: rows * cols }, (_, i) =>
      field?.point(field.cellId(Math.floor(i / cols), i % cols)),
    );
    const seen = plants.filter(
      (at) =>
        at &&
        at.x > 0 &&
        at.x < innerWidth &&
        at.y > 0 &&
        !cards.some(
          // A plant is about 4 px high on the smallest phone, and its foot is what is measured.
          (box) =>
            box && at.x > box.left && at.x < box.right && at.y > box.top - 4 && at.y < box.bottom,
        ),
    );
    return { hidden: plants.length - seen.length, all: plants.length };
  });

test('every plant is in sight while the sums are asked, hinted at, missed and solved', async ({
  page,
}) => {
  await openSums(page);
  const found: string[] = [];
  const look = async (when: string): Promise<void> => {
    for (const frame of FRAMES) {
      await page.setViewportSize(frame);
      // The canvas takes its new size in one frame, the plot its new place in the next.
      await page.evaluate(
        () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
      );
      const { hidden, all } = await plotIn(page);
      expect(all).toBeGreaterThan(3);
      if (hidden > 0)
        found.push(`${frame.width}x${frame.height} ${when}: ${hidden} of ${all} plants are hidden`);
    }
  };
  await look('asked');
  const [turn, hint] = [0, 1].map((n) => page.locator('.field-tools button').nth(n));
  for (const rung of [1, 2, 3]) {
    await hint?.tap();
    await look(`hint ${rung}`);
  }
  const right = (await state(page))?.correctOptions ?? [];
  const sums = page.locator('.field-answers .answer');
  const wrong = (await sums.evaluateAll((all) => all.map((sum) => sum.dataset.option ?? ''))).find(
    (id) => !right.includes(id),
  );
  for (const miss of [1, 2, 3]) {
    for (const id of [wrong, right[0]])
      await page.locator(`.field-answers .answer[data-option="${id}"]`).tap();
    await page.locator('.field-equations > .primary').tap();
    await look(`miss ${miss}`);
  }
  await phaseIs(page, 'solved');
  for (const frame of FRAMES) {
    await page.setViewportSize(frame);
    await expect(turn as NonNullable<typeof turn>).toBeInViewport({ ratio: 1 });
    for (const sum of await sums.all()) await expect(sum).toBeInViewport({ ratio: 1 });
  }
  expect(found).toEqual([]);
});
