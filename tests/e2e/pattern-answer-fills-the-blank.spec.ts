// A pattern's hidden terms are shown as "?" in the story. Once a term is
// settled — answered right, or shown after the third miss — the story fills
// that "?" in, the way the picture already does, instead of leaving the
// child reading a blank the game has just told them.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { openLevel } from './phone-sideways-panel-faults';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'desktop-chromium', 'one project is enough');
});

async function typeAnswer(page: import('@playwright/test').Page, value: number): Promise<void> {
  const row = page.locator('.kit-step').last();
  for (const digit of String(value))
    await row.locator('.kit-pad__key', { hasText: new RegExp(`^${digit}$`) }).click();
  await row.locator('.kit-pad__key--ok').click();
}

test('garden pattern: the third miss fills the first blank in the story', async ({ page }) => {
  await openLevel(page, 'garden', 'vi');
  const steps = await page.evaluate(() => window.__levelSweep?.present('pattern-add', 3, 2));
  if (!steps) throw new Error('no steps');
  const story = page.locator('.kit-step-card__story');
  await expect(story).toContainText('?, ?');
  const first = (steps[0] as { answer: number }).answer;
  for (let miss = 0; miss < 3; miss++) {
    await typeAnswer(page, first + 1);
    await page.waitForTimeout(400);
  }
  await expect(story).toContainText(`${first}, ?`);
  const second = (steps[1] as { answer: number }).answer;
  await typeAnswer(page, second);
  await expect(story).toContainText(`${first}, ${second}`);
  await expect(story).not.toContainText('?');
});

test('practice pattern: a right answer fills the blank in the story', async ({ page }) => {
  await openLevel(page, 'garden', 'vi');
  await page.evaluate(() => document.querySelector<HTMLElement>('.level-leave')?.click());
  await page.waitForTimeout(600);
  const opened = await page.evaluate(() => window.__game?.openPracticeItem('pattern-add', 3, 2));
  if (!opened) throw new Error('practice item did not open');
  const story = page.locator('#dialog-content .kit-step-card__story');
  await expect(story).toContainText('?, ?');
  const first = (opened.steps[0] as { answer: number }).answer;
  await typeAnswer(page, first);
  await expect(story).toContainText(`${first}, ?`);
});
