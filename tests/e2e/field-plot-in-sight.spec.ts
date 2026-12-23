// The field asks which two sums fit the plot, and after the answer the guide asks the child to turn
// it: on a low phone held upright every plant has to stay in sight above the panel for that, turned
// or not, with every hint and remark open, and the button that turns the plot has to stay as well.
// The panel gives up the question there, so the guide has to ask it, in the first round too.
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

/** Plants the first plot and answers it, which opens a round with the four sums. */
async function plantAndAnswer(page: Page): Promise<void> {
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
}

/** The second round of the first stage asks for two sums, and so does the first of the second. */
async function openSums(page: Page, stage: number): Promise<void> {
  await startPlaying(page);
  await page.evaluate(async (again) => {
    window.__game?.seedProgress({ bridgeComplete: true, completedLevels: again ? ['field'] : [] });
    if (again) await window.__game?.seedStageProgress('field', [2]);
    window.__game?.enterLevel('field' as never);
  }, stage > 1);
  if (stage === 1) await plantAndAnswer(page);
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

/** Numbers beside the rows that lie on each other. */
const numbersOnEachOther = (page: Page) =>
  page.evaluate(() => {
    const numbers = [...document.querySelectorAll('.field-label--skip')].map((node) => ({
      text: node.textContent,
      box: node.getBoundingClientRect(),
    }));
    return numbers.flatMap((a, i) =>
      numbers.slice(i + 1).flatMap((b) => {
        const wide = Math.min(a.box.right, b.box.right) - Math.max(a.box.left, b.box.left);
        const high = Math.min(a.box.bottom, b.box.bottom) - Math.max(a.box.top, b.box.top);
        return wide > 1 && high > 1 ? [`${a.text} and ${b.text}`] : [];
      }),
    );
  });

/** Turns the plot by a quarter and waits until it lies still. */
async function turnPlot(page: Page): Promise<void> {
  const rows = (await state(page))?.rows;
  await page.locator('.field-tools button').first().tap();
  await expect.poll(async () => (await state(page))?.rows).not.toBe(rows);
  const corner = () =>
    page.evaluate(() => JSON.stringify(window.__field?.point(window.__field.cellId(0, 0))));
  let last = '';
  await expect
    .poll(async () => {
      const before = last;
      last = await corner();
      return last === before;
    })
    .toBe(true);
}

for (const [stage, name] of [
  [1, 'the second round of a run'],
  [2, 'the first round of a run'],
] as const)
  test(`${name}: every plant is in sight while the sums are asked, hinted at, missed and solved`, async ({
    page,
  }) => {
    await openSums(page, stage);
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
        const at = `${frame.width}x${frame.height} ${when}`;
        if (hidden > 0) found.push(`${at}: ${hidden} of ${all} plants are hidden`);
        for (const pair of await numbersOnEachOther(page)) found.push(`${at}: ${pair} overlap`);
      }
    };
    await look('asked');
    for (const frame of FRAMES) {
      await page.setViewportSize(frame);
      const question = page
        .locator('.field-speech, .field-prompt')
        .filter({ hasText: 'Chọn 2 phép tính đúng với ruộng này', visible: true });
      await expect(question.first()).toBeInViewport({ ratio: 1 });
    }
    const [turn, hint] = [0, 1].map((n) => page.locator('.field-tools button').nth(n));
    for (const rung of [1, 2, 3]) {
      await hint?.tap();
      await look(`hint ${rung}`);
    }
    const right = (await state(page))?.correctOptions ?? [];
    const sums = page.locator('.field-answers .answer');
    const wrong = (
      await sums.evaluateAll((all) => all.map((sum) => sum.dataset.option ?? ''))
    ).find((id) => !right.includes(id));
    for (const miss of [1, 2, 3]) {
      for (const id of [wrong, right[0]])
        await page.locator(`.field-answers .answer[data-option="${id}"]`).tap();
      await page.locator('.field-equations > .primary').tap();
      await look(`miss ${miss}`);
      if (miss !== 1) continue;
      await turnPlot(page);
      await look('miss 1, turned');
      await turnPlot(page);
    }
    await phaseIs(page, 'solved');
    for (const frame of FRAMES) {
      await page.setViewportSize(frame);
      await expect(turn as NonNullable<typeof turn>).toBeInViewport({ ratio: 1 });
      for (const sum of await sums.all()) await expect(sum).toBeInViewport({ ratio: 1 });
    }
    expect(found).toEqual([]);
  });
