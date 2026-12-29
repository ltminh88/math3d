// The flat shapes of grade 1 on the glass: three big buttons that each draw a shape and no
// words, and a picture built of shapes whose every piece takes a number when it is tapped, the
// wrong kind as well as the right one, so tapping everything never spells the answer.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

async function openMath1(page: Page, width = 1194, height = 834): Promise<void> {
  await page.addInitScript(() => Object.assign(globalThis, { __MATH1_READY__: true }));
  await page.setViewportSize({ width, height });
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  expect(await page.evaluate(() => window.__game?.enterHomeLevel('math1', 1))).toBe('entered');
  await expect(page.locator('.math1-panel .kit-step')).toBeVisible();
}

async function show(page: Page, item: Record<string, unknown>): Promise<void> {
  await page.evaluate(
    (question) =>
      (window as unknown as { __math1: { show(q: unknown): void } }).__math1.show(question),
    item,
  );
  await expect(page.locator('.math1-panel .kit-step')).toBeVisible();
}

const drawnButtons = (page: Page) => page.locator('.math1-panel .kit-choices--drawn button');
const pieces = (page: Page) => page.locator('.math1-panel .g1-shape-piece');
const pieceNumbers = (page: Page) =>
  page.locator('.math1-panel .g1-numbers .g1-thing__number').allTextContents();

test('three buttons draw the shapes and write no words, and the done line names the shape', async ({
  page,
}) => {
  await openMath1(page);
  await show(page, {
    skillId: 'g1-flat-shapes',
    tier: 1,
    story: { key: 'whichShape', params: { shape: 'k:shapeTriangle' } },
    steps: [
      {
        kind: 'choice',
        prompt: { key: '' },
        options: [
          { id: 'square', label: { key: 'pickSquare' }, correct: false, drawing: 'square-4:1' },
          {
            id: 'triangle',
            label: { key: 'pickTriangle' },
            correct: true,
            drawing: 'triangle-3:0',
          },
          { id: 'circle', label: { key: 'pickCircle' }, correct: false, drawing: 'circle-1:2' },
        ],
      },
    ],
    work: [],
    hints: [[{ key: 'lookAtSides' }, { key: 'planTriangle' }]],
    numbers: 'shape:triangle-3',
  });
  await expect(drawnButtons(page)).toHaveCount(3);
  for (const button of await drawnButtons(page).all()) {
    await expect(button.locator('svg.g1-shape-face')).toHaveCount(1);
    expect((await button.textContent())?.trim()).toBe('');
    const box = await button.boundingBox();
    expect(box?.width ?? 0).toBeGreaterThanOrEqual(44);
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  }
  expect(await drawnButtons(page).nth(1).getAttribute('aria-label')).toBe('Hình tam giác');
  await drawnButtons(page).nth(1).tap();
  await expect(page.locator('.math1-panel .kit-step--done')).toContainText('Hình tam giác');
});

test('every piece of a shape picture takes a number, and the last hint rings one example', async ({
  page,
}) => {
  await openMath1(page);
  await show(page, {
    skillId: 'g1-count-shapes',
    tier: 1,
    story: { key: 'howManyShapes', params: { shape: 'k:shapeSquare' } },
    steps: [
      {
        kind: 'choice',
        prompt: { key: '' },
        options: [2, 3, 4].map((n) => ({
          id: String(n),
          label: { key: 'n', params: { n } },
          correct: n === 3,
        })),
      },
    ],
    work: [],
    scene: {
      kind: 'g1-shape-picture',
      picture: 'houses',
      asked: 'square',
      pieces: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
      seed: 0,
    },
    hints: [
      [
        { key: 'lookTouchPieces', params: { shape: 'k:shapeSquare' } },
        { key: 'planOnlyAsked', params: { shape: 'k:shapeSquare' } },
      ],
    ],
    numbers: 'houses:square:0123456789',
  });
  await expect(pieces(page)).toHaveCount(10);
  const picture = page.locator('.math1-panel svg.dialog-scene');
  expect(await picture.getAttribute('aria-label')).not.toMatch(/\d/);
  // The roof is a triangle, the body a square: both take a number, so tapping every piece
  // counts them all and never gives the three squares away.
  await pieces(page).nth(0).tap();
  await pieces(page).nth(3).tap();
  await pieces(page).nth(0).tap();
  expect(await pieceNumbers(page)).toEqual(['1', '', '', '2', '', '', '', '', '', '']);
  await page.locator('.math1-panel .g1-recount').tap();
  expect(await pieceNumbers(page)).toEqual(Array(10).fill(''));
  for (let i = 0; i < 3; i++) await page.locator('.numberfort-hint-button').click();
  await expect(page.locator('.math1-panel .g1-shape-piece--example')).toHaveCount(1);
});

test('the pieces stay finger-sized with air between them, on an iPad and on phones', async ({
  page,
}) => {
  await openMath1(page);
  const frames = [
    [1194, 834, 56],
    [1024, 694, 56],
    [834, 1194, 56],
    [412, 839, 44],
    [375, 667, 44],
    [360, 640, 44],
    [844, 390, 44],
    [667, 375, 44],
  ] as const;
  for (const [width, height, least] of frames) {
    await page.setViewportSize({ width, height });
    await show(page, {
      skillId: 'g1-count-shapes',
      tier: 1,
      story: { key: 'howManyShapes', params: { shape: 'k:shapeTriangle' } },
      steps: [
        {
          kind: 'choice',
          prompt: { key: '' },
          options: [3, 4, 5].map((n) => ({
            id: String(n),
            label: { key: 'n', params: { n } },
            correct: n === 4,
          })),
        },
      ],
      work: [],
      scene: {
        kind: 'g1-shape-picture',
        picture: 'rocket',
        asked: 'triangle',
        pieces: [0, 1, 2, 3, 4, 5, 6, 7, 8],
        seed: 7,
      },
      hints: [
        [
          { key: 'lookTouchPieces', params: { shape: 'k:shapeTriangle' } },
          { key: 'planOnlyAsked', params: { shape: 'k:shapeTriangle' } },
        ],
      ],
      numbers: 'rocket:triangle:012345678',
    });
    const boxes = await page.evaluate(() =>
      [...document.querySelectorAll('.math1-panel .g1-shape-piece__body')].map((one) => {
        const box = one.getBoundingClientRect();
        return { x: box.x, y: box.y, width: box.width, height: box.height };
      }),
    );
    expect(boxes, `${width}x${height}`).toHaveLength(9);
    for (const box of boxes) {
      expect(Math.min(box.width, box.height), `${width}x${height} piece`).toBeGreaterThanOrEqual(
        least - 0.5,
      );
    }
    let leastGap = Infinity;
    for (const [i, a] of boxes.entries())
      for (const b of boxes.slice(i + 1)) {
        const dx = Math.max(b.x - (a.x + a.width), a.x - (b.x + b.width));
        const dy = Math.max(b.y - (a.y + a.height), a.y - (b.y + b.height));
        leastGap = Math.min(leastGap, Math.max(dx, dy));
      }
    expect(leastGap, `${width}x${height} air`).toBeGreaterThanOrEqual(7.5);
    const panel = page.locator('.math1-panel');
    const scroll = await panel.evaluate((el) => el.scrollHeight - el.clientHeight);
    expect(scroll, `${width}x${height} scroll`).toBeLessThanOrEqual(1);
  }
});

const drawnItem = {
  skillId: 'g1-flat-shapes',
  tier: 1,
  story: { key: 'whichShape', params: { shape: 'k:shapeTriangle' } },
  steps: [
    {
      kind: 'choice',
      prompt: { key: '' },
      options: [
        { id: 'triangle', label: { key: 'pickTriangle' }, correct: true, drawing: 'triangle-3:0' },
        { id: 'square', label: { key: 'pickSquare' }, correct: false, drawing: 'square-4:2' },
        { id: 'circle', label: { key: 'pickCircle' }, correct: false, drawing: 'circle-1:4' },
      ],
    },
  ],
  work: [],
  hints: [[{ key: 'lookAtSides' }, { key: 'planCountSides' }]],
  numbers: 'triangle',
};

test('a tapped piece is marked by its own outline, its number in its middle', async ({ page }) => {
  await openMath1(page);
  await show(page, {
    skillId: 'g1-count-shapes',
    tier: 1,
    story: { key: 'howManyShapes', params: { shape: 'k:shapeTriangle' } },
    steps: [
      {
        kind: 'choice',
        prompt: { key: '' },
        options: [3, 4, 5].map((n) => ({
          id: String(n),
          label: { key: 'n', params: { n } },
          correct: n === 4,
        })),
      },
    ],
    work: [],
    scene: {
      kind: 'g1-shape-picture',
      picture: 'garden',
      asked: 'triangle',
      pieces: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
      seed: 0,
    },
    hints: [
      [
        { key: 'lookTouchPieces', params: { shape: 'k:shapeTriangle' } },
        { key: 'planOnlyAsked', params: { shape: 'k:shapeTriangle' } },
      ],
    ],
    numbers: 'garden:triangle:0123456789',
  });
  // No drawn ground behind any piece: tapping adds no shape to the picture being counted.
  await expect(page.locator('.math1-panel .g1-shape-piece__ground')).toHaveCount(0);
  const leaf = pieces(page).nth(9); // a triangle turned on its side
  const before = await leaf.evaluate((el) => {
    const body = el.querySelector('.g1-flat-shape__body') as SVGElement;
    return getComputedStyle(body).strokeWidth;
  });
  await leaf.tap();
  const marked = await page.evaluate(() => {
    const piece = document.querySelectorAll('.math1-panel .g1-shape-piece')[9] as Element;
    const body = piece.querySelector('.g1-flat-shape__body') as SVGElement;
    const number = document.querySelectorAll('.math1-panel .g1-thing__number')[9] as Element;
    const pieceBox = body.getBoundingClientRect();
    const numberBox = number.getBoundingClientRect();
    return {
      strokeWidth: getComputedStyle(body).strokeWidth,
      number: number.textContent,
      inside:
        numberBox.x >= pieceBox.x &&
        numberBox.y >= pieceBox.y &&
        numberBox.x + numberBox.width <= pieceBox.x + pieceBox.width &&
        numberBox.y + numberBox.height <= pieceBox.y + pieceBox.height,
    };
  });
  expect(Number.parseFloat(marked.strokeWidth)).toBeGreaterThan(Number.parseFloat(before));
  expect(marked.number).toBe('1');
  expect(marked.inside).toBe(true);
});

test('drawn buttons take the whole card in a row, big enough, and stay put for a hint', async ({
  page,
}) => {
  await openMath1(page);
  const frames = [
    [1194, 834, 140],
    [1024, 694, 140],
    [834, 1194, 140],
    [667, 375, 90],
    [693, 320, 90],
    [844, 390, 90],
    [412, 839, 90],
  ] as const;
  for (const [width, height, leastFrame] of frames) {
    await page.setViewportSize({ width, height });
    await show(page, drawnItem);
    const measure = () =>
      page.evaluate(() => {
        const panel = document.querySelector('.math1-panel') as HTMLElement;
        const story = panel.querySelector('.kit-step-card__story')?.getBoundingClientRect();
        const buttons = [...panel.querySelectorAll('.kit-choices--drawn button')].map((b) => {
          const box = b.getBoundingClientRect();
          const face = b.querySelector('svg.g1-shape-face')?.getBoundingClientRect();
          return {
            x: box.x,
            y: box.y,
            width: box.width,
            height: box.height,
            frame: Math.min(face?.width ?? 0, face?.height ?? 0) * (120 / 132),
          };
        });
        return {
          storyY: story?.y ?? 0,
          storyBottom: story?.bottom ?? 0,
          buttons,
          scroll: panel.scrollHeight - panel.clientHeight,
        };
      });
    const first = await measure();
    expect(first.buttons, `${width}x${height}`).toHaveLength(3);
    // One row under the question, spanning the card.
    expect(first.buttons[0]?.y, `${width}x${height} row`).toBeGreaterThanOrEqual(
      first.storyBottom - 1,
    );
    expect(
      Math.abs((first.buttons[0]?.y ?? 0) - (first.buttons[2]?.y ?? 0)),
      `${width}x${height} row`,
    ).toBeLessThanOrEqual(1);
    expect(first.buttons[2]?.x, `${width}x${height} row`).toBeGreaterThan(first.buttons[0]?.x ?? 0);
    for (const button of first.buttons)
      expect(button.frame, `${width}x${height} frame`).toBeGreaterThanOrEqual(leastFrame - 0.5);
    expect(first.scroll, `${width}x${height} scroll`).toBeLessThanOrEqual(1);
    await page.locator('.numberfort-hint-button').click();
    await expect(page.locator('.math1-panel .numberfort-hint')).toBeVisible();
    const afterHint = await measure();
    expect(afterHint.buttons.map((b) => [Math.round(b.x), Math.round(b.y)])).toEqual(
      first.buttons.map((b) => [Math.round(b.x), Math.round(b.y)]),
    );
  }
});

test('in the practice box the close button clears the third drawn button', async ({ page }) => {
  await page.addInitScript(() => Object.assign(globalThis, { __MATH1_READY__: true }));
  await page.setViewportSize({ width: 844, height: 390 });
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  await page.evaluate(async () => {
    await window.__game?.seedFactStats({ 'sk:g1-flat-shapes': { box: 1 } });
    await window.__game?.seedStageProgress('math1', [1]);
  });
  await page.locator('#english-home-daily').tap();
  await waitDialogSettled(page);
  await expect(page.locator('#dialog-content .kit-choices--drawn button')).toHaveCount(3);
  const frames = [
    [667, 375],
    [740, 360],
    [844, 390],
    [693, 320],
    [568, 320],
  ] as const;
  for (const [width, height] of frames) {
    await page.setViewportSize({ width, height });
    const boxes = await page.evaluate(() => {
      const close = document.querySelector('#close-dialog')?.getBoundingClientRect();
      const third = document
        .querySelectorAll('#dialog-content .kit-choices--drawn button')[2]
        ?.getBoundingClientRect();
      const face = document
        .querySelector('#dialog-content .kit-choices--drawn button svg.g1-shape-face')
        ?.getBoundingClientRect();
      return {
        close: close && { x: close.x, y: close.y, right: close.right, bottom: close.bottom },
        third: third && { x: third.x, y: third.y, right: third.right, bottom: third.bottom },
        frame: Math.min(face?.width ?? 0, face?.height ?? 0) * (120 / 132),
      };
    });
    const overlap =
      boxes.close && boxes.third
        ? Math.max(
            0,
            Math.min(boxes.close.right, boxes.third.right) - Math.max(boxes.close.x, boxes.third.x),
          ) *
          Math.max(
            0,
            Math.min(boxes.close.bottom, boxes.third.bottom) -
              Math.max(boxes.close.y, boxes.third.y),
          )
        : -1;
    expect(overlap, `${width}x${height} overlap`).toBe(0);
    expect(boxes.frame, `${width}x${height} frame`).toBeGreaterThanOrEqual(89.5);
  }
});
