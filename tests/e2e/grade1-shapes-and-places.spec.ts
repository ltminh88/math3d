// The flat shapes of grade 1 on the glass: three big buttons that each draw a shape and no
// words, and a picture built of shapes whose every piece takes a number when it is tapped, the
// wrong kind as well as the right one, so tapping everything never spells the answer.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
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
        options: [1, 2, 3].map((n) => ({
          id: String(n),
          label: { key: 'n', params: { n } },
          correct: n === 2,
        })),
      },
    ],
    work: [],
    scene: {
      kind: 'g1-shape-picture',
      picture: 'house',
      asked: 'square',
      palette: 0,
      flipped: false,
    },
    hints: [[{ key: 'lookTouchPieces' }, { key: 'planOnlyAsked' }]],
    numbers: 'house:square',
  });
  await expect(pieces(page)).toHaveCount(5);
  const picture = page.locator('.math1-panel svg.dialog-scene');
  expect(await picture.getAttribute('aria-label')).not.toMatch(/\d/);
  // The roof is a triangle, the body a square: both take a number, so tapping all five pieces
  // counts five and never gives the two squares away.
  await pieces(page).nth(0).tap();
  await pieces(page).nth(2).tap();
  await pieces(page).nth(0).tap();
  expect(await pieceNumbers(page)).toEqual(['1', '', '2', '', '']);
  await page.locator('.math1-panel .g1-recount').tap();
  expect(await pieceNumbers(page)).toEqual(['', '', '', '', '']);
  for (let i = 0; i < 3; i++) await page.locator('.numberfort-hint-button').click();
  await expect(page.locator('.math1-panel .g1-shape-piece--example')).toHaveCount(1);
});

test('the pieces stay finger-sized with air between them, on an iPad and on phones', async ({
  page,
}) => {
  await openMath1(page);
  const frames = [
    [1194, 834, 56],
    [834, 1194, 56],
    [412, 839, 44],
    [844, 390, 44],
  ] as const;
  for (const [width, height, least] of frames) {
    await page.setViewportSize({ width, height });
    await show(page, {
      skillId: 'g1-count-shapes',
      tier: 1,
      story: { key: 'howManyShapes', params: { shape: 'k:shapeTriangle' } },
      steps: [{ kind: 'number', prompt: { key: '' }, answer: 3 }],
      work: [],
      scene: {
        kind: 'g1-shape-picture',
        picture: 'rocket',
        asked: 'triangle',
        palette: 1,
        flipped: true,
      },
      hints: [[{ key: 'lookTouchPieces' }, { key: 'planOnlyAsked' }]],
      numbers: 'rocket:triangle',
    });
    const boxes = await page.evaluate(() =>
      [...document.querySelectorAll('.math1-panel .g1-shape-piece__body')].map((one) => {
        const box = one.getBoundingClientRect();
        return { x: box.x, y: box.y, width: box.width, height: box.height };
      }),
    );
    expect(boxes, `${width}x${height}`).toHaveLength(6);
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
