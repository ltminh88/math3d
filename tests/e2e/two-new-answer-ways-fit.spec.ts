// The two new answer ways at every window size they must live in: a word
// tapped in its sentence and cards sorted into groups, in a stage shell and
// the practice box, in both languages and with wider letters. Nothing scrolls,
// nothing is covered, every target keeps its size and its gap, punctuation
// stays with its word, and choosing moves no button.
import { test } from '@playwright/test';
import { expect, waitForStoreBoot } from './legacy-live-save-fixtures';
import { cases } from './two-new-answer-ways-cases';
import { measureCases } from './two-new-answer-ways-harness';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: 180_000 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'desktop-chromium', 'sets its own window sizes');
});

/** Upright phones, sideways phones, iPads whole, and split windows. */
const WINDOWS = [
  [360, 592],
  [375, 667],
  [390, 844],
  [412, 700],
  [430, 932],
  [640, 340],
  [740, 360],
  [844, 390],
  [932, 430],
  [744, 1024],
  [820, 1180],
  [1024, 768],
  [1180, 820],
  [1366, 1024],
  [438, 670],
  [552, 900],
  [704, 1194],
] as const;

test('both new ways fit every window, in both shells and languages', async ({ page }) => {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => window.__game !== undefined);
  const faults: string[] = [];
  for (const [width, height] of WINDOWS) {
    await page.setViewportSize({ width, height });
    await page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
    );
    faults.push(...(await measureCases(page, cases())));
  }
  expect(faults.slice(0, 40)).toEqual([]);
  expect(faults).toEqual([]);
});
