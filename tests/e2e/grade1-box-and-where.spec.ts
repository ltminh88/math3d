// The cube, the cuboid and where a thing stands, on the glass: three big buttons that each
// draw a solid or a real thing and no words, and a place picture whose things stand clear of
// the mark, on an iPad and on phones, with nothing scrolling.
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
const panelScroll = (page: Page) =>
  page.locator('.math1-panel').evaluate((el) => el.scrollHeight - el.clientHeight);

const solidItem = {
  skillId: 'g1-box-and-cube',
  tier: 1,
  story: { key: 'whichThingSolid', params: { solid: 'k:solidBox' } },
  steps: [
    {
      kind: 'choice',
      prompt: { key: '' },
      options: [
        { id: 'ball', label: { key: 'solidThingBall' }, correct: false, drawing: 'object-ball' },
        { id: 'brick', label: { key: 'solidThingBrick' }, correct: true, drawing: 'object-brick' },
        {
          id: 'party-hat',
          label: { key: 'solidThingPartyHat' },
          correct: false,
          drawing: 'object-party-hat',
        },
      ],
    },
  ],
  work: [],
  hints: [[{ key: 'lookAtFaces' }, { key: 'planBoxThing' }]],
  numbers: 'solid:object-brick',
};

test('three buttons draw the things and no words, big enough on every screen', async ({ page }) => {
  await openMath1(page);
  const frames = [
    [1194, 834, 140],
    [1024, 694, 140],
    [834, 1194, 140],
    [667, 375, 90],
    [844, 390, 90],
    [412, 839, 90],
  ] as const;
  for (const [width, height, leastFrame] of frames) {
    await page.setViewportSize({ width, height });
    await show(page, solidItem);
    await expect(drawnButtons(page)).toHaveCount(3);
    for (const button of await drawnButtons(page).all()) {
      await expect(button.locator('svg.g1-shape-face')).toHaveCount(1);
      expect((await button.textContent())?.trim()).toBe('');
      const face = await button.locator('svg.g1-shape-face').boundingBox();
      expect(Math.min(face?.width ?? 0, face?.height ?? 0) * (120 / 132)).toBeGreaterThanOrEqual(
        leastFrame - 0.5,
      );
    }
    expect(await panelScroll(page), `${width}x${height} scroll`).toBeLessThanOrEqual(1);
  }
  expect(await drawnButtons(page).nth(1).getAttribute('aria-label')).toBe('Viên gạch');
  await drawnButtons(page).nth(1).tap();
  await expect(page.locator('.math1-panel .kit-step--done')).toContainText('Viên gạch');
});

const whereItem = (
  layout: string,
  mark: string,
  things: readonly string[],
  direction?: number,
) => ({
  skillId: 'g1-where-is-it',
  tier: 3,
  story: { key: 'whereSide', params: { thing: 'k:placeCat', mark: 'k:placeStool' } },
  steps: [
    {
      kind: 'choice',
      prompt: { key: '' },
      options: [
        { id: 'left', label: { key: 'pickLeft' }, correct: true },
        { id: 'right', label: { key: 'pickRight' }, correct: false },
      ],
    },
  ],
  work: [],
  scene: {
    kind: 'g1-where',
    layout,
    mark,
    a: things[0],
    b: things[1],
    c: things[2] ?? '',
    ...(direction ? { direction } : {}),
    seed: 3,
  },
  hints: [[{ key: 'lookSide', params: { mark: 'k:placeStool' } }, { key: 'planSide' }]],
  numbers: `where:${layout}`,
});

test('a place picture stands clear and does not scroll, in every layout', async ({ page }) => {
  await openMath1(page);
  const layouts = [
    whereItem('side', 'stool', ['cat', 'dog', 'bird']),
    whereItem('side', 'tree', ['cat', 'dog', 'bird']),
    whereItem('side', 'bed', ['cat', 'dog', 'ball']),
    whereItem('above', 'table', ['cat', 'dog', 'bird']),
    whereItem('above', 'bed', ['cat', 'dog', 'apple']),
    whereItem('front', 'person', ['cat', 'dog'], 1),
    whereItem('front', 'lorry', ['ball', 'apple'], -1),
    whereItem('between', '', ['cat', 'dog', 'apple']),
  ];
  const frames = [
    [1194, 834],
    [834, 1194],
    [667, 375],
    [844, 390],
    [412, 839],
  ] as const;
  for (const [width, height] of frames) {
    await page.setViewportSize({ width, height });
    for (const item of layouts) {
      await show(page, item);
      const picture = page.locator('.math1-panel svg.dialog-scene.g1-where-scene');
      await expect(picture).toHaveCount(1);
      const box = await picture.boundingBox();
      expect(box?.width ?? 0, `${width}x${height}`).toBeGreaterThanOrEqual(200);
      expect(await panelScroll(page), `${width}x${height} scroll`).toBeLessThanOrEqual(1);
      // The word answers stay finger-sized.
      for (const button of await page.locator('.math1-panel .kit-choices button').all()) {
        const buttonBox = await button.boundingBox();
        expect(buttonBox?.height ?? 0).toBeGreaterThanOrEqual(44);
      }
    }
  }
});

test('in the practice box the close button clears the third drawn solid button', async ({
  page,
}) => {
  await page.addInitScript(() => Object.assign(globalThis, { __MATH1_READY__: true }));
  await page.setViewportSize({ width: 844, height: 390 });
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  await page.evaluate(async () => {
    await window.__game?.seedFactStats({ 'sk:g1-box-and-cube': { box: 1 } });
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
