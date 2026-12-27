// The three blockers of the independent read: a hint must not erase the mark of the things
// that leave, the recount button must not eat a tap on a thing, and the third hint must not
// renumber what is left into the answer. Plus: a mouse tap leaves the number keys working,
// and the longest stories fit without scrolling.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

type Scene = Record<string, unknown>;

async function openMath1(page: Page, width = 1194, height = 834): Promise<void> {
  await page.addInitScript(() => Object.assign(globalThis, { __MATH1_READY__: true }));
  await page.setViewportSize({ width, height });
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  expect(await page.evaluate(() => window.__game?.enterHomeLevel('math1', 1))).toBe('entered');
  await expect(page.locator('.math1-panel .kit-step')).toBeVisible();
}

async function show(page: Page, scene: Scene, story = 'Có mấy quả táo?') {
  const item = {
    skillId: 'g1-count-to-5',
    tier: 1,
    story: { key: story },
    steps: [{ kind: 'number', prompt: { key: '' }, answer: 7 }],
    work: [],
    scene,
    hints: [[{ key: 'Nhìn vào hình nhé.' }, { key: 'Chạm từng vật một nhé.' }]],
  };
  await page.evaluate(
    (question) =>
      (window as unknown as { __math1: { show(q: unknown): void } }).__math1.show(question),
    item,
  );
  await expect(page.locator('.math1-panel svg.dialog-scene')).toBeVisible();
}

const things = (page: Page) => page.locator('.math1-panel .g1-thing');
const numbers = (page: Page) => page.locator('.math1-panel .g1-thing__number').allTextContents();
const hint = async (page: Page, times: number): Promise<void> => {
  for (let i = 0; i < times; i++) await page.locator('.numberfort-hint-button').click();
};

test('the second hint keeps the mark of the things that leave', async ({ page }) => {
  await openMath1(page);
  await show(page, { kind: 'g1-take-away', thing: 'apple', count: 7, taken: 3 });
  await hint(page, 2);
  const leaving = page.locator('.math1-panel .g1-thing--leaving .g1-thing__ground').first();
  const staying = page
    .locator('.math1-panel .g1-thing:not(.g1-thing--leaving) .g1-thing__ground')
    .first();
  const dash = (locator: typeof leaving) =>
    locator.evaluate((el) => getComputedStyle(el).strokeDasharray);
  expect(await dash(leaving)).not.toBe(await dash(staying));
  expect(await dash(leaving)).toContain('10');
});

test('tapping every one of ten things counts to ten, rows and strewn', async ({ page }) => {
  await openMath1(page);
  for (const scene of [
    { kind: 'g1-things-to-count', thing: 'apple', count: 10, layout: 'rows' },
    { kind: 'g1-things-to-count', thing: 'apple', count: 10, layout: 'strewn', seed: 42 },
    { kind: 'g1-take-away', thing: 'apple', count: 10, taken: 3, seed: 7 },
    { kind: 'g1-two-groups', thing: 'apple', first: 6, second: 9, mode: 'join', seed: 13 },
  ] as Scene[]) {
    await show(page, scene);
    const count = await things(page).count();
    for (let i = 0; i < count; i++) await things(page).nth(i).click({ force: true });
    const shown = (await numbers(page)).filter((n) => n !== '').map(Number);
    expect(Math.max(...shown), JSON.stringify(scene)).toBe(count);
    expect(new Set(shown).size, JSON.stringify(scene)).toBe(count);
  }
});

test('the third hint clears the counts instead of renumbering into the answer', async ({
  page,
}) => {
  await openMath1(page);
  await show(page, { kind: 'g1-take-away', thing: 'apple', count: 7, taken: 3 });
  for (let i = 0; i < 7; i++) await things(page).nth(i).click({ force: true });
  expect((await numbers(page)).filter((n) => n !== '')).toHaveLength(7);
  await hint(page, 3);
  await expect(page.locator('.math1-panel .g1-thing--gone')).toHaveCount(3);
  expect((await numbers(page)).filter((n) => n !== '')).toEqual([]);
});

test('a mouse tap on a thing leaves the number keys working; right click counts nothing', async ({
  page,
}) => {
  await openMath1(page);
  await show(page, { kind: 'g1-things-to-count', thing: 'apple', count: 5, layout: 'rows' });
  await things(page).nth(1).click({ button: 'right' });
  expect((await numbers(page)).filter((n) => n !== '')).toEqual([]);
  await things(page).nth(0).click();
  expect((await numbers(page)).filter((n) => n !== '')).toEqual(['1']);
  await page.keyboard.press('7');
  await expect(page.locator('.math1-panel .kit-step')).toContainText('7');
});

test('the longest stories fit the card without scrolling', async ({ page }) => {
  const longVi = 'Trong rổ có 9 quả táo, mẹ bỏ thêm 1 quả vào. Hỏi trong rổ có tất cả mấy quả táo?';
  for (const [width, height] of [
    [750, 734],
    [1080, 734],
    [1133, 720],
  ] as const) {
    await openMath1(page, width, height);
    await show(
      page,
      { kind: 'g1-two-groups', thing: 'apple', first: 9, second: 1, mode: 'join' },
      longVi,
    );
    const scroll = await page.evaluate(() => {
      const panel = document.querySelector('.math1-panel');
      return panel ? panel.scrollHeight - panel.clientHeight : -1;
    });
    expect(scroll, `${width}x${height}`).toBeLessThanOrEqual(1);
  }
});
