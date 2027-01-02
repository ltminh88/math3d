// The door to grade-3 Vietnamese and its page of stages. Without the test flag neither child
// sees anything new; with it, the older child goes in by the door and finds the written stages.
import { test } from '@playwright/test';
import { VIET3_WRITTEN_STAGES } from '../../src/viet3/viet3-readiness';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { GRADE1_NAME, GRADE3_NAME, openAs, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

test('the door stands there without the flag', async ({ page }, info) => {
  const press = presser(info);
  await openAs(page, GRADE3_NAME);
  await expect(page.locator('#play-viet3')).toBeVisible();
  // The English page of this child carries the row of its two subjects without the flag too.
  await press(page.locator('#play-english'));
  await expect(page.locator('#english-home')).toBeVisible();
  await expect(page.locator('.home-subject-tab')).toHaveText(['Tiếng Anh', 'Tiếng Việt']);
});

for (const flag of [false, true])
  test(`the younger child sees nothing new, flag ${flag ? 'on' : 'off'}`, async ({ page }) => {
    if (flag)
      await page.addInitScript(() => {
        Object.assign(globalThis, { __VIET3_READY__: true });
      });
    await openAs(page, GRADE1_NAME);
    await expect(page.locator('#play-viet3')).toHaveCount(0);
    // This child lands on the English page itself.
    await expect(page.locator('#english-home')).toBeVisible();
    // The row of subjects is the three it has always been.
    await expect(page.locator('.home-subject-tab')).toHaveText(['Tiếng Anh', 'Toán', 'Tiếng Việt']);
  });

for (const [width, height] of [
  [1366, 1000],
  [740, 360],
  [375, 667],
] as const)
  test(`the door and the page of stages at ${width}x${height}`, async ({ page }, info) => {
    const press = presser(info);
    await page.setViewportSize({ width, height });
    await page.addInitScript(() => {
      Object.assign(globalThis, { __VIET3_READY__: true });
    });
    await openAs(page, GRADE3_NAME);
    const door = page.locator('#play-viet3');
    await expect(door).toBeVisible();
    const box = await door.boundingBox();
    expect(box).not.toBeNull();
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(width + 0.5);
    expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(height + 0.5);
    await press(door);
    await expect(page.locator('#english-home')).toHaveAttribute('data-subject', 'viet3');
    // The first stage is open; the next written ones of its block wait for a star.
    await expect(page.locator('#english-home .english-home-card[data-stage="1"]')).toBeEnabled();
    for (const stage of [2, 3, 4]) {
      const card = page.locator(`#english-home .english-home-card[data-stage="${stage}"]`);
      await expect(card).toBeVisible();
      await expect(card).toBeDisabled();
    }
    // The written stages of the second block stand in the folded block: the smallest
    // of them is open once the block is unfolded, the rest wait for a star.
    const written = VIET3_WRITTEN_STAGES.filter((stage) => stage >= 5 && stage <= 8);
    const [first, ...rest] = written;
    const cardOf = (stage: number) =>
      page.locator(`#english-home .english-home-card[data-stage="${stage}"]`);
    if (first !== undefined) {
      await expect(cardOf(first)).toBeHidden();
      await press(page.locator('.english-home-block-header', { hasText: 'Miêu tả và so sánh' }));
      await expect(cardOf(first)).toBeVisible();
      await expect(cardOf(first)).toBeEnabled();
      for (const stage of rest) {
        await expect(cardOf(stage)).toBeVisible();
        await expect(cardOf(stage)).toBeDisabled();
      }
    }
    // No stage past the written ones is offered as playable.
    for (const stage of [5, 9, 13, 17]) {
      const card = page.locator(`#english-home .english-home-card[data-stage="${stage}"]`);
      if ((await card.count()) > 0) await expect(card).toBeDisabled();
    }
  });
