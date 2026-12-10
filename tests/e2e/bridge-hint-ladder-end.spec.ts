// Bridge quiz hint ladder: each press shows a new rung, and once the last rung is up the hint
// button says so and stops taking presses instead of repeating the last rung.
// Taps on touch projects, clicks on desktop. Uses `window.__game` (test builds only).
import { type Locator, type Page, type TestInfo, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const isTouch = (info: TestInfo) => info.project.use.hasTouch === true;

async function press(target: Locator, touch: boolean): Promise<void> {
  if (touch) await target.tap();
  else await target.click();
}

async function openBridgeQuiz(page: Page, touch: boolean): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await press(page.locator('#play'), touch);
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.teleport(-3, 3.6));
  await expect(page.locator('#interact')).toContainText('Nói chuyện với VLM');
  await press(page.locator('#interact'), touch);
  await press(page.locator('#accept-quest'), touch);
  await expect(page.locator('.answers .answer')).toHaveCount(3);
}

test('the hint button shows every rung once, then says the hints are used up', async ({
  page,
}, info) => {
  const touch = isTouch(info);
  await openBridgeQuiz(page, touch);
  const hint = page.locator('#hint');
  const rungs: string[] = [];
  for (let i = 0; i < 3; i++) {
    await expect(hint).toBeEnabled();
    await press(hint, touch);
    rungs.push((await page.locator('#hint-area p').first().textContent()) ?? '');
  }
  expect(new Set(rungs).size).toBe(3);
  await expect(hint).toBeDisabled();
  await expect(hint).toContainText('Đã xem hết gợi ý');
});

test('wrong answers climb the same ladder and also close it', async ({ page }, info) => {
  const touch = isTouch(info);
  await openBridgeQuiz(page, touch);
  const stones = Number(((await page.locator('.equation').textContent()) ?? '').match(/\d+/)?.[0]);
  const wrong = page.locator(`.answers .answer:not([data-value="${stones}"])`);
  await expect(wrong).toHaveCount(2);
  for (const button of await wrong.all()) await press(button, touch);
  await expect(page.locator('#hint')).toBeEnabled();
  await press(page.locator('#hint'), touch);
  await expect(page.locator('#hint')).toBeDisabled();
  await expect(page.locator('#hint')).toContainText('Đã xem hết gợi ý');
});

test('after the hint button locks, keys 1-3 still answer and taps still answer', async ({
  page,
}, info) => {
  const touch = isTouch(info);
  await openBridgeQuiz(page, touch);
  const hint = page.locator('#hint');
  for (let i = 0; i < 3; i++) {
    await expect(hint).toBeEnabled();
    await press(hint, touch);
  }
  await expect(hint).toBeDisabled();
  // The locked button keeps the focus it had; keys and taps must still reach the answers.
  const first = page.locator('.answers .answer').first();
  if (touch) await first.tap();
  else await page.keyboard.press('1');
  await expect(first).toBeDisabled();
});
