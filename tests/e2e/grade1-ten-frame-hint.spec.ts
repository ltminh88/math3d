// A sum within ten is asked with no picture; the ten-frame comes with the second hint, so a
// child who can do it in their head is not shown the answer's shape first. Its room is kept
// from the start, so the number pad does not move when the frame appears.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

async function openMath1(page: Page, width: number, height: number): Promise<void> {
  await page.addInitScript(() => Object.assign(globalThis, { __MATH1_READY__: true }));
  await page.setViewportSize({ width, height });
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  // The question is handed in, so any stage will do; the first one is open to every child.
  expect(await page.evaluate(() => window.__game?.enterHomeLevel('math1', 1))).toBe('entered');
  await expect(page.locator('.math1-panel .kit-step')).toBeVisible();
}

test('the ten-frame waits for the second hint and the pad stays put', async ({ page }) => {
  for (const [width, height] of [
    [1194, 834],
    [834, 1194],
    [412, 839],
    [667, 375],
  ] as const) {
    await openMath1(page, width, height);
    const item = {
      skillId: 'g1-add-within-10',
      tier: 1,
      story: { key: 'addUp', params: { a: 4, b: 3 } },
      steps: [{ kind: 'number', prompt: { key: '' }, answer: 7 }],
      work: [],
      hintScene: { kind: 'g1-ten-frame', thing: 'apple', count: 4 },
      hints: [
        [
          { key: 'lookFingersAdd', params: { a: 4, b: 3 } },
          { key: 'planCountOn', params: { a: 4, b: 3 } },
        ],
      ],
      sum: '4+3',
    };
    await page.evaluate(
      (question) =>
        (window as unknown as { __math1: { show(q: unknown): void } }).__math1.show(question),
      item,
    );
    const frame = page.locator('.math1-panel svg.dialog-scene');
    const pad = page.locator('.math1-panel .kit-pad');
    await expect(pad).toBeVisible();
    await expect(frame).toBeHidden();
    // While the frame waits, the question stands in the picture's room, not under a blank.
    const story = await page.locator('.math1-panel .kit-step-card__story').boundingBox();
    const room = await page.locator('.math1-panel .numberfort-scene').boundingBox();
    if (!story || !room) throw new Error('the question is not on the glass');
    expect(story.y, `${width}x${height} story in picture room`).toBeGreaterThanOrEqual(room.y - 1);
    expect(story.y + story.height).toBeLessThanOrEqual(room.y + room.height + 1);
    const before = await pad.boundingBox();
    await page.locator('.numberfort-hint-button').click();
    await expect(frame).toBeHidden();
    await page.locator('.numberfort-hint-button').click();
    await expect(frame).toBeVisible();
    await expect(page.locator('.math1-panel .g1-thing')).toHaveCount(4);
    const after = await pad.boundingBox();
    if (!before || !after) throw new Error('the number pad is not on the glass');
    expect(Math.abs(after.x - before.x), `${width}x${height} pad x`).toBeLessThanOrEqual(8);
    expect(Math.abs(after.y - before.y), `${width}x${height} pad y`).toBeLessThanOrEqual(8);
  }
});
