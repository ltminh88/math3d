// A whole run of grade-1 Vietnamese played by touch: eight questions, then
// the celebration. The stage opens only in the test build.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { giveTheDeviceAVoice } from './spoken-questions';
import { GRADE1_NAME, openAs, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

interface VietState {
  round: number;
  total: number;
  done: boolean;
  steps: { kind: string; index?: number; answer?: number[] | boolean }[];
  stepIndex: number;
  answered: boolean;
}

const state = (page: Page): Promise<VietState> =>
  page.evaluate(() => (window as unknown as { __viet1: { state(): VietState } }).__viet1.state());

test('a run of Vietnamese stage 1 by touch', async ({ page }, info) => {
  const press = presser(info);
  await page.addInitScript(() => {
    Object.assign(globalThis, { __VIET1_READY__: true });
    let seed = 20261230;
    Math.random = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
  });
  await giveTheDeviceAVoice(page);
  await openAs(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  expect(await page.evaluate(() => window.__game?.enterHomeLevel('viet1', 1))).toBe('entered');
  await expect(page.locator('.viet1-panel .kit-question-speaker')).toBeVisible();
  for (let round = 0; round < 8; round++) {
    const now = await state(page);
    expect(now.total).toBe(8);
    const step = now.steps[now.stepIndex];
    if (!step) throw new Error(`round ${round}: no step`);
    if (step.kind === 'choice') {
      await press(page.locator('.viet1-panel .kit-choices button').nth(step.index ?? 0));
    } else if (step.kind === 'verdict') {
      await press(page.locator('.viet1-panel .kit-verdict button').nth(step.answer ? 0 : 1));
    } else if (step.kind === 'order') {
      for (const tile of step.answer as number[])
        await press(page.locator(`.viet1-panel .kit-order__tile[data-tile="${tile}"]`));
      await press(page.locator('.viet1-panel .kit-order__done'));
    } else throw new Error(`round ${round}: step ${step.kind}`);
    await expect(page.locator('.viet1-panel .numberfort-next')).toBeVisible();
    await press(page.locator('.viet1-panel .numberfort-next'));
  }
  await expect(page.locator('.numberfort-done')).toBeVisible();
});
