// Shared helpers for the LOOK workbook variant specs (spelling, sentence match, picture fill):
// start a scripted workbook run, read the current answer and check touch sizes at the viewport.
import type { Locator, Page } from '@playwright/test';
import type { EnglishScriptSlot } from '../../src/english/english-types';
import { expect } from './legacy-live-save-fixtures';

export async function startSlots(
  page: Page,
  slots: readonly EnglishScriptSlot[],
  seed: number,
  stage: number,
): Promise<void> {
  await page.evaluate(([s, sd, st]) => window.__game?.island.startWorkbookScript(s, sd, st), [
    slots,
    seed,
    stage,
  ] as const);
  await expect(page.locator('.english-widget')).toBeVisible();
}

/** The live run's state: round number, skill and hint rung. */
export const runState = (page: Page) => page.evaluate(() => window.__game?.island.state() ?? null);

export const currentAnswer = (page: Page) =>
  page.evaluate(() => window.__game?.island.currentAnswer() ?? null);

export const feedback = (page: Page): Locator => page.locator('.english-feedback');

/** Every target is at least `min` px tall and 44 px wide, and inside the viewport width. */
export async function expectTargets(targets: Locator, min: number, page: Page): Promise<void> {
  const width = page.viewportSize()?.width ?? 0;
  const count = await targets.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    const box = await targets.nth(i).boundingBox();
    if (!box) throw new Error('target not laid out');
    expect(box.height, `target ${i} height`).toBeGreaterThanOrEqual(min);
    expect(box.width, `target ${i} width`).toBeGreaterThanOrEqual(44);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
  }
}

/** Moves to the next round and waits until the run shows round `round`. */
export async function nextRound(
  page: Page,
  press: (target: Locator) => Promise<void>,
  round: number,
): Promise<void> {
  await press(page.locator('.english-next'));
  await expect.poll(async () => (await runState(page))?.round).toBe(round);
}
