// The pictures of grade-1 maths a child counts by touching: things strewn or in rows, a ten-frame,
// two groups (joined, or one under a cloth), things taken away leaving a faint trace, and two rows
// to compare. A tap lights a thing and gives it its number; tapping it again adds nothing; the
// recount button clears the numbers. The picture's label names the things and never how many.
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

async function show(page: Page, scene: Scene, answer: 'choice' | 'number' = 'choice') {
  const option = (n: number) => ({
    id: String(n),
    label: { key: String(n) },
    correct: n === 7,
    ...(n === 7 ? {} : { misconception: 'careless' }),
  });
  const item = {
    skillId: 'g1-count-to-5',
    tier: 1,
    story: { key: 'Có mấy quả táo?' },
    steps: [
      answer === 'choice'
        ? { kind: 'choice', prompt: { key: '' }, options: [6, 7, 8].map(option) }
        : { kind: 'number', prompt: { key: '' }, answer: 7 },
    ],
    work: [],
    scene,
    hints: [[{ key: 'Nhìn vào hình nhé.' }, { key: 'Chạm từng vật một nhé.' }]],
  };
  await page.evaluate(
    (question) =>
      (window as unknown as { __math1: { show(q: unknown): void } }).__math1.show(question),
    item,
  );
  const picture = page.locator('.math1-panel svg.dialog-scene');
  await expect(picture).toBeVisible();
  return picture;
}

const things = (page: Page) => page.locator('.math1-panel .g1-thing');
const numbers = (page: Page) => page.locator('.math1-panel .g1-thing__number').allTextContents();

async function hint(page: Page, times: number): Promise<void> {
  for (let i = 0; i < times; i++) await page.locator('.numberfort-hint-button').click();
}

/** The ground of each thing on the glass, in px. */
function grounds(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll('.math1-panel .g1-thing__ground')].map((ground) => {
      const box = ground.getBoundingClientRect();
      return { x: box.x, y: box.y, width: box.width, height: box.height };
    }),
  );
}

function leastGap(boxes: { x: number; y: number; width: number; height: number }[]): number {
  let least = Infinity;
  for (const [i, a] of boxes.entries())
    for (const b of boxes.slice(i + 1)) {
      const dx = Math.max(b.x - (a.x + a.width), a.x - (b.x + b.width));
      const dy = Math.max(b.y - (a.y + a.height), a.y - (b.y + b.height));
      least = Math.min(least, Math.max(dx, dy));
    }
  return least;
}

test('strewn things count by touch, keep their number, and recount from the start', async ({
  page,
}) => {
  await openMath1(page);
  const picture = await show(page, {
    kind: 'g1-things-to-count',
    thing: 'apple',
    count: 9,
    layout: 'strewn',
    seed: 42,
  });
  await expect(things(page)).toHaveCount(9);
  expect(await picture.getAttribute('aria-label')).not.toMatch(/\d/);
  const recount = page.locator('.math1-panel .g1-recount');
  await expect(recount).toBeHidden();

  await things(page).nth(2).tap();
  await things(page).nth(0).tap();
  await things(page).nth(2).tap(); // already counted: no new number
  expect(await numbers(page)).toEqual(['2', '', '1', '', '', '', '', '', '']);
  await expect(recount).toBeVisible();
  await expect(recount).toContainText('Đếm lại');

  // The order numbers are drawn last, on top of every thing.
  const drawn = await page.evaluate(() =>
    [
      ...document.querySelectorAll(
        '.math1-panel .g1-thing__picture, .math1-panel .g1-thing__number',
      ),
    ].map((one) => one.getAttribute('class')),
  );
  expect(drawn.slice(-9)).toEqual(Array(9).fill('g1-thing__number'));
  await recount.tap();
  expect(await numbers(page)).toEqual(Array(9).fill(''));
  await expect(recount).toBeHidden();

  // The keyboard counts too, and the key is not taken for an answer.
  await things(page).nth(4).focus();
  await page.keyboard.press('Enter');
  await things(page).nth(5).focus();
  await page.keyboard.press(' ');
  expect((await numbers(page)).slice(4, 6)).toEqual(['1', '2']);
});

test('twenty things stay large enough to touch, with air between them', async ({ page }) => {
  // Window, least ground of a thing, least air between two grounds. On the small landscape phone
  // twenty things leave a pitch of about 55 px: the ground keeps its 44 px and the air gives way.
  const frames = [
    [1194, 834, 56, 8],
    [834, 1194, 56, 8],
    [412, 839, 44, 8],
    [844, 390, 44, 6],
  ] as const;
  await openMath1(page);
  for (const [width, height, least, air] of frames) {
    await page.setViewportSize({ width, height });
    await show(page, { kind: 'g1-things-to-count', thing: 'star', count: 20, layout: 'rows' });
    const boxes = await grounds(page);
    expect(boxes, `${width}x${height}`).toHaveLength(20);
    for (const box of boxes) {
      expect(box.width, `${width}x${height} ground`).toBeGreaterThanOrEqual(least - 0.5);
      expect(box.height, `${width}x${height} ground`).toBeGreaterThanOrEqual(least - 0.5);
    }
    expect(leastGap(boxes), `${width}x${height} air`).toBeGreaterThanOrEqual(air - 0.5);
    const panel = page.locator('.math1-panel');
    const scroll = await panel.evaluate((el) => el.scrollHeight - el.clientHeight);
    expect(scroll, `${width}x${height} scroll`).toBeLessThanOrEqual(1);
  }
  // On the upright iPad a number pad takes some of the picture's room; twenty things still fit.
  await page.setViewportSize({ width: 834, height: 1194 });
  await show(
    page,
    { kind: 'g1-things-to-count', thing: 'star', count: 20, layout: 'rows' },
    'number',
  );
  for (const box of await grounds(page))
    expect(box.width, '834x1194 with a number pad').toBeGreaterThanOrEqual(55.5);
});

test('a ten-frame fills from the left and its things count by touch', async ({ page }) => {
  await openMath1(page);
  const picture = await show(page, { kind: 'g1-ten-frame', thing: 'orange', count: 7 });
  await expect(things(page)).toHaveCount(7);
  await expect(page.locator('.math1-panel .g1-frame-cell--empty')).toHaveCount(3);
  expect(await picture.getAttribute('aria-label')).not.toMatch(/\d/);
  await things(page).nth(6).tap();
  await things(page).nth(0).tap();
  expect(await numbers(page)).toEqual(['2', '', '', '', '', '', '1']);
  await page.locator('.math1-panel .g1-recount').tap();
  expect(await numbers(page)).toEqual(Array(7).fill(''));
});

test('two groups come together on the last hint, at once when motion is reduced', async ({
  page,
}) => {
  await openMath1(page);
  await show(page, { kind: 'g1-two-groups', thing: 'ball', first: 3, second: 4, mode: 'join' });
  await expect(things(page)).toHaveCount(7);
  const groups = page.locator('.math1-panel .g1-group');
  await expect(groups).toHaveCount(2);
  const apart = await groups.nth(1).evaluate((el) => el.getBoundingClientRect().x);
  const resting = await groups.nth(1).evaluate((el) => getComputedStyle(el).transitionDuration);
  expect(resting).toBe('0s'); // reduced motion: no drifting
  await hint(page, 3);
  await expect
    .poll(() => groups.nth(1).evaluate((el) => el.getBoundingClientRect().x))
    .toBeLessThan(apart - 10);
  await things(page).nth(0).tap();
  await things(page).nth(6).tap();
  expect(await numbers(page)).toEqual(['1', '', '', '', '', '', '2']);
});

test('a group under a cloth shows a question mark and none of its things', async ({ page }) => {
  await openMath1(page);
  const picture = await show(page, {
    kind: 'g1-two-groups',
    thing: 'cat',
    first: 4,
    second: 3,
    mode: 'hidden',
  });
  await expect(things(page)).toHaveCount(4);
  await expect(page.locator('.math1-panel .g1-cloth')).toBeVisible();
  await expect(page.locator('.math1-panel .g1-cloth__mark')).toHaveText('?');
  expect(await picture.getAttribute('aria-label')).not.toMatch(/\d/);
  await hint(page, 3);
  await expect(things(page)).toHaveCount(4); // a hint never lifts the cloth
});

test('things taken away leave a faint trace and the rest still count', async ({ page }) => {
  await openMath1(page);
  await show(page, { kind: 'g1-take-away', thing: 'fish', count: 8, taken: 3 });
  await expect(things(page)).toHaveCount(8);
  // The things that will leave are marked from the start, and only fade on the last hint.
  await expect(page.locator('.math1-panel .g1-thing--leaving')).toHaveCount(3);
  await expect(page.locator('.math1-panel .g1-thing--gone')).toHaveCount(0);
  await hint(page, 3);
  await expect(page.locator('.math1-panel .g1-thing--gone')).toHaveCount(3);
  const gone = page.locator('.math1-panel .g1-thing--gone').first();
  expect(Number(await gone.evaluate((el) => getComputedStyle(el).opacity))).toBeLessThan(0.4);
  const left = page.locator('.math1-panel .g1-thing:not(.g1-thing--gone)');
  await expect(left).toHaveCount(5);
  await left.nth(0).tap();
  await left.nth(4).tap();
  expect((await numbers(page)).filter(Boolean)).toEqual(['1', '2']);
});

test('two rows line up in columns and a hint joins each pair', async ({ page }) => {
  await openMath1(page);
  const picture = await show(page, {
    kind: 'g1-two-rows',
    thing: 'apple',
    bottomThing: 'orange',
    top: 5,
    bottom: 3,
  });
  await expect(things(page)).toHaveCount(8);
  expect(await picture.getAttribute('aria-label')).not.toMatch(/\d/);
  const boxes = await grounds(page);
  for (let column = 0; column < 3; column++)
    expect(Math.abs((boxes[column]?.x ?? 0) - (boxes[5 + column]?.x ?? 0))).toBeLessThan(1);
  await expect(page.locator('.math1-panel .g1-pair-line')).toHaveCount(0);
  await hint(page, 3);
  await expect(page.locator('.math1-panel .g1-pair-line')).toHaveCount(3);
  // Each row counts from one, so the last number of a row is what the child compares.
  await things(page).nth(0).tap();
  await things(page).nth(5).tap();
  expect(await numbers(page)).toEqual(['1', '', '', '', '', '1', '', '']);
});

test('the layout and the seed move the things in the picture itself', async ({ page }) => {
  await openMath1(page);
  const places = async (scene: Scene) => {
    await show(page, scene);
    return page.evaluate(() =>
      [...document.querySelectorAll('.math1-panel .g1-thing__picture')].map((one) => {
        const box = one.getBoundingClientRect();
        return [Math.round(box.x + box.width / 2), Math.round(box.y + box.height / 2)];
      }),
    );
  };
  const rows = await places({
    kind: 'g1-things-to-count',
    thing: 'apple',
    count: 9,
    layout: 'rows',
  });
  const strewn = await places({
    kind: 'g1-things-to-count',
    thing: 'apple',
    count: 9,
    layout: 'strewn',
    seed: 42,
  });
  const strewnAgain = await places({
    kind: 'g1-things-to-count',
    thing: 'apple',
    count: 9,
    layout: 'strewn',
    seed: 42,
  });
  const strewnOther = await places({
    kind: 'g1-things-to-count',
    thing: 'apple',
    count: 9,
    layout: 'strewn',
    seed: 43,
  });
  expect(strewn).not.toEqual(rows);
  expect(strewnAgain).toEqual(strewn);
  expect(strewnOther).not.toEqual(strewn);
});

test('things are measured on the small landscape phone and the iPad', async ({ page }) => {
  // Least ground of a thing and least air between two grounds, measured on the glass. The need
  // is a 44 px ground on a phone and 56 px on an iPad, with 8 px of air. The cells below that
  // need are named remainders, not passes: the card leaves the picture 193 px wide at 667x375,
  // and a picture five things across (a ten-frame, two rows) or two groups side by side cannot
  // reach a 44 px ground with 8 px of air in that room; ten things in rows keep their ground
  // and give up air first. Those cells hold their measured floor until the picture room grows.
  const frames = [
    // width, height, then [least ground, least air] for each scene below
    [
      667,
      375,
      [
        [44, 8],
        [44, 8],
        [44, 6.5],
        [35.5, 2.5],
        [37, 5.2],
        [37, 5.2],
        [44, 6.9],
        [35.5, 2.5],
      ],
    ],
    [
      1024,
      694,
      [
        [56, 8],
        [56, 8],
        [56, 8],
        [56, 4],
        [56, 8],
        [56, 8],
        [56, 8],
        [56, 4],
      ],
    ],
  ] as const;
  const scenes: readonly (readonly [string, Scene])[] = [
    ['five in rows', { kind: 'g1-things-to-count', thing: 'apple', count: 5, layout: 'rows' }],
    [
      'five strewn',
      { kind: 'g1-things-to-count', thing: 'apple', count: 5, layout: 'strewn', seed: 7 },
    ],
    ['ten in rows', { kind: 'g1-things-to-count', thing: 'apple', count: 10, layout: 'rows' }],
    ['a ten-frame', { kind: 'g1-ten-frame', thing: 'apple', count: 7 }],
    ['two groups', { kind: 'g1-two-groups', thing: 'apple', first: 3, second: 4, mode: 'join' }],
    [
      'a group under a cloth',
      { kind: 'g1-two-groups', thing: 'apple', first: 4, second: 3, mode: 'hidden' },
    ],
    ['taken away', { kind: 'g1-take-away', thing: 'apple', count: 8, taken: 3 }],
    ['two rows', { kind: 'g1-two-rows', thing: 'apple', top: 5, bottom: 3 }],
  ];
  await openMath1(page);
  for (const [width, height, floors] of frames) {
    await page.setViewportSize({ width, height });
    for (const [index, [name, scene]] of scenes.entries()) {
      const [least, air] = floors[index] as readonly [number, number];
      const picture = await show(page, scene);
      const boxes = await grounds(page);
      const frame = await picture.boundingBox();
      if (!frame) throw new Error('the picture is not on the glass');
      const where = `${width}x${height} ${name}`;
      expect(boxes.length, where).toBeGreaterThan(0);
      for (const box of boxes) {
        expect(box.width, `${where} ground`).toBeGreaterThanOrEqual(least - 0.5);
        expect(box.height, `${where} ground`).toBeGreaterThanOrEqual(least - 0.5);
        // Not clipped: the whole ground lies inside the picture and inside the window.
        expect(box.x, `${where} left`).toBeGreaterThanOrEqual(frame.x - 1);
        expect(box.y, `${where} top`).toBeGreaterThanOrEqual(frame.y - 1);
        expect(box.x + box.width, `${where} right`).toBeLessThanOrEqual(frame.x + frame.width + 1);
        expect(box.y + box.height, `${where} bottom`).toBeLessThanOrEqual(
          frame.y + frame.height + 1,
        );
        expect(box.x + box.width, `${where} in window`).toBeLessThanOrEqual(width + 1);
        expect(box.y + box.height, `${where} in window`).toBeLessThanOrEqual(height + 1);
      }
      expect(leastGap(boxes), `${where} air`).toBeGreaterThanOrEqual(air - 0.5);
      const scroll = await page
        .locator('.math1-panel')
        .evaluate((el) => el.scrollHeight - el.clientHeight);
      expect(scroll, `${where} scroll`).toBeLessThanOrEqual(1);
      if (name === 'five in rows') {
        await things(page).nth(0).tap();
        const hit = await page.locator('.math1-panel .g1-recount__hit').boundingBox();
        expect(hit?.height ?? 0, `${where} recount`).toBeGreaterThanOrEqual(43.5);
      }
    }
  }
});

test('two rows of seven or more stand in two lines and the hint dims the pairs', async ({
  page,
}) => {
  await openMath1(page);
  await show(page, {
    kind: 'g1-two-rows',
    thing: 'apple',
    bottomThing: 'orange',
    top: 9,
    bottom: 7,
  });
  await expect(things(page)).toHaveCount(16);
  for (const box of await grounds(page))
    expect(box.width, '1194x834 ground').toBeGreaterThanOrEqual(55.5);
  await hint(page, 3);
  await expect(page.locator('.math1-panel .g1-pair-line')).toHaveCount(0);
  await expect(page.locator('.math1-panel .g1-thing--paired')).toHaveCount(14);
  const dim = page.locator('.math1-panel .g1-thing--paired').first();
  expect(Number(await dim.evaluate((el) => getComputedStyle(el).opacity))).toBeLessThan(0.6);
  const bright = page.locator('.math1-panel .g1-thing:not(.g1-thing--paired)');
  await expect(bright).toHaveCount(2);
  expect(
    Number(await bright.first().evaluate((el) => getComputedStyle(el).opacity)),
  ).toBeGreaterThan(0.9);
});

test('a finger resting on the glass does not stop the other finger counting', async ({ page }) => {
  await openMath1(page);
  await show(page, { kind: 'g1-things-to-count', thing: 'apple', count: 6, layout: 'rows' });
  const cdp = await page.context().newCDPSession(page);
  const picture = await page.locator('.math1-panel svg.dialog-scene').boundingBox();
  const target = await things(page).nth(3).boundingBox();
  if (!picture || !target) throw new Error('the picture is not on the glass');
  const resting = { x: picture.x + 6, y: picture.y + picture.height - 6, id: 1 };
  const tapping = { x: target.x + target.width / 2, y: target.y + target.height / 2, id: 2 };
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [resting] });
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [resting, tapping],
  });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [resting] });
  await expect.poll(() => numbers(page)).toEqual(['', '', '', '1', '', '']);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
});

test('the recount button never lies over a strewn thing, whatever the seed', async ({ page }) => {
  await openMath1(page);
  for (const seed of [1, 7, 42, 1234, 98765]) {
    await show(page, {
      kind: 'g1-things-to-count',
      thing: 'apple',
      count: 10,
      layout: 'strewn',
      seed,
    });
    await things(page).first().click();
    const button = await page.locator('.math1-panel .g1-recount__ground').boundingBox();
    if (!button) throw new Error('no recount button');
    for (const ground of await grounds(page)) {
      const overlapX =
        Math.min(ground.x + ground.width, button.x + button.width) - Math.max(ground.x, button.x);
      const overlapY =
        Math.min(ground.y + ground.height, button.y + button.height) - Math.max(ground.y, button.y);
      expect(Math.min(overlapX, overlapY), `seed ${seed}`).toBeLessThanOrEqual(0);
    }
  }
});
