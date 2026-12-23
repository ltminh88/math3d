// The child counts the rows and the plants of a plot, and after the answer the guide asks to turn
// it: on a low phone held upright every plant has to stay in sight above the panel for that, turned
// or not, with every hint and remark open, and the button that turns the plot has to stay as well.
// Over the four sums the panel gives up its question there, so the guide has to ask it, in the
// first round of a run too.
import { type Page, test } from '@playwright/test';
import { enterFieldWithLongPlots, fieldState as state, typeNumber } from './field-long-plots';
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

/** Small phones held sideways, the first with Safari's bars showing. */
const SIDEWAYS = [
  { width: 667, height: 331 },
  { width: 667, height: 375 },
  { width: 740, height: 360 },
];

const phaseIs = (page: Page, phase: string) =>
  expect.poll(async () => (await state(page))?.phase).toBe(phase);
const guide = (page: Page) => page.locator('.field-speech');
const tool = (page: Page, name: 'turn' | 'hint') =>
  page.locator('.field-tools button').nth(name === 'turn' ? 0 : 1);

async function plant(page: Page): Promise<void> {
  await phaseIs(page, 'planting');
  await expect(async () => {
    const [row] = await page.evaluate(() => window.__field?.openRows() ?? []);
    const at = row && (await page.evaluate((id) => window.__field?.point(id), row));
    if (at) await page.touchscreen.tap(at.x, at.y);
    expect((await state(page))?.phase).toBe('answer');
  }).toPass({ timeout: 60_000, intervals: [250] });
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

/** Numbers that stand more than a row away from the row they count. */
const numbersOffTheirRow = (page: Page) =>
  page.evaluate(() => {
    const field = window.__field;
    const rowAt = (row: number) => field?.point(field.cellId(row, 0))?.y ?? Number.NaN;
    return [...document.querySelectorAll('.field-label--skip')].flatMap((node, row) => {
      const { top, bottom } = node.getBoundingClientRect();
      const near = Math.abs((top + bottom) / 2 - rowAt(row)) < rowAt(1) - rowAt(0);
      return near ? [] : [`${node.textContent} of row ${row + 1}`];
    });
  });

/** Looks at the plot on every phone and collects what is wrong there. */
function watch(page: Page, frames = FRAMES) {
  const found: string[] = [];
  const look = async (when: string): Promise<void> => {
    for (const frame of frames) {
      await page.setViewportSize(frame);
      // The canvas takes its new size in one frame, the plot its new place in the next.
      await page.evaluate(
        () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
      );
      const { hidden, all } = await plotIn(page);
      expect(all, 'one of the longest plots').toBeGreaterThanOrEqual(24);
      const at = `${frame.width}x${frame.height} ${when}`;
      if (hidden > 0) found.push(`${at}: ${hidden} of ${all} plants are hidden`);
      for (const pair of await numbersOnEachOther(page)) found.push(`${at}: ${pair} overlap`);
    }
  };
  return { found, look };
}

/** The hint that counts on from row to row has written a number beside every row. */
async function everyRowHasItsNumber(page: Page): Promise<void> {
  const rows = (await state(page))?.rows;
  await expect(page.locator('.field-label--skip')).toHaveCount(rows ?? Number.NaN);
}

/** Turns the plot by a quarter and waits until it lies still. */
async function turnPlot(page: Page): Promise<void> {
  const rows = (await state(page))?.rows;
  await tool(page, 'turn').tap();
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

for (const { name, stage, question } of [
  { name: 'planted', stage: 1, question: 'Ruộng có tất cả bao nhiêu cây?' },
  { name: 'missing a number', stage: 3, question: 'Điền số còn thiếu' },
])
  test(`a plot ${name} in the first round: every plant is in sight over the number pad`, async ({
    page,
  }) => {
    await enterFieldWithLongPlots(page, stage);
    if (stage === 1) await plant(page);
    await expect(page.locator('.field-pad')).toBeVisible();
    await expect(guide(page)).toContainText(question);
    const { found, look } = watch(page);
    await look('asked');
    await tool(page, 'hint').tap();
    await look('hint 1');
    // No plot has a hundred plants, and none of these a hundred rows.
    await typeNumber(page, 99);
    await expect(page.locator('.field-panel .feedback')).toContainText('Chưa đúng');
    await look('hint 1, missed');
    await turnPlot(page);
    await look('hint 1, missed, turned');
    for (const rung of [2, 3]) {
      await tool(page, 'hint').tap();
      await look(`hint ${rung}, missed, turned`);
    }
    // A child who looks for a missing number is told what to count, not the numbers themselves.
    if (stage === 1) await everyRowHasItsNumber(page);
    expect(found).toEqual([]);
  });

test('a phone held sideways: every plant is in sight and the numbers beside the rows lie apart', async ({
  page,
}) => {
  await enterFieldWithLongPlots(page, 1);
  await plant(page);
  // Turned, so that the plot has eight to ten rows.
  await turnPlot(page);
  const { found, look } = watch(page, SIDEWAYS);
  await look('asked, turned');
  for (const rung of [1, 2, 3]) {
    await tool(page, 'hint').tap();
    await look(`hint ${rung}, turned`);
  }
  await everyRowHasItsNumber(page);
  for (const button of ['out', 'out', 'in', 'in', 'in']) {
    await page.locator(`.level-zoom__${button}`).tap();
    await expect.poll(() => numbersOffTheirRow(page), `zoomed ${button}`).toEqual([]);
    expect(await numbersOnEachOther(page), `zoomed ${button}`).toEqual([]);
  }
  expect(found).toEqual([]);
});

for (const { name, stage } of [
  { name: 'second', stage: 1 },
  { name: 'first', stage: 2 },
])
  test(`the four sums in the ${name} round: every plant is in sight until they are solved`, async ({
    page,
  }) => {
    await enterFieldWithLongPlots(page, stage);
    if (stage === 1) {
      await plant(page);
      await typeNumber(page, (await state(page))?.answer);
      await page.locator('.field-next').tap();
    }
    await expect(page.locator('.field-equations')).toBeVisible();
    expect((await state(page))?.type).toBe('equations');
    const { found, look } = watch(page);
    await look('asked');
    for (const frame of FRAMES) {
      await page.setViewportSize(frame);
      const question = page
        .locator('.field-speech, .field-prompt')
        .filter({ hasText: 'Chọn 2 phép tính đúng với ruộng này', visible: true });
      await expect(question.first()).toBeInViewport({ ratio: 1 });
    }
    for (const rung of [1, 2, 3]) {
      await tool(page, 'hint').tap();
      await look(`hint ${rung}`);
    }
    await everyRowHasItsNumber(page);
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
      await expect(tool(page, 'turn')).toBeInViewport({ ratio: 1 });
      for (const sum of await sums.all()) await expect(sum).toBeInViewport({ ratio: 1 });
    }
    expect(found).toEqual([]);
  });
