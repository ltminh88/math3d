import { test } from '@playwright/test';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';
import { readTableQuestion } from './table-question-parser';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

// Distractor invariants hold in the real UI: 30 practice questions over all tables, each with
// 3 unique options that include the answer; answering correctly pays the original +10 XP.
test('30 practice questions: 3 unique options including the answer', async ({ page }) => {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.locator('#play').click();
  await page.locator('#learn').click();
  await page.locator('#practice-all').click();
  const seen = new Set<string>();
  for (let i = 0; i < 30; i++) {
    // The shown form decides the answer (R188) — parsed by the shared helper.
    const { answer, label } = await readTableQuestion(page.locator('#dialog-content'));
    const values = await page
      .locator('.answer')
      .evaluateAll((buttons) => buttons.map((el) => Number((el as HTMLElement).dataset.value)));
    expect(values, label).toHaveLength(3);
    expect(new Set(values).size, label).toBe(3);
    expect(values, label).toContain(answer);
    seen.add(label);
    // dispatchEvent: no actionability wait (frames are slow behind the blurred dialog).
    await page.locator(`.answer[data-value="${answer}"]`).dispatchEvent('click');
    await expect(page.locator('#feedback')).toHaveClass(/success/);
    await page.locator('#next-question').dispatchEvent('click');
  }
  expect(seen.size).toBeGreaterThan(3);
  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  await expect(page.locator('#coins')).toHaveText('150');
});

// R285/R286: a bridge question answered wrong once, then right, pays the
// half tier — +5 XP · +2 coins, not the full +10 XP · +5 coins. (On main
// the feedback still shows the full amounts and the wallet lands at 5.)
test('bridge: one wrong then right pays half (+2 coins)', async ({ page }) => {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.locator('#play').click();
  await page.locator('#learn').click();
  await page.locator('#practice-all').click();
  const { answer } = await readTableQuestion(page.locator('#dialog-content'));
  const values = await page
    .locator('.answer')
    .evaluateAll((buttons) => buttons.map((el) => Number((el as HTMLElement).dataset.value)));
  const wrong = values.find((v) => v !== answer);
  expect(wrong).toBeDefined();
  await page.locator(`.answer[data-value="${wrong}"]`).dispatchEvent('click');
  await expect(page.locator('#feedback')).toHaveClass(/gentle/);
  await page.locator(`.answer[data-value="${answer}"]`).dispatchEvent('click');
  await expect(page.locator('#feedback')).toHaveClass(/success/);
  await expect(page.locator('#feedback')).toContainText('+5 XP · +2 xu');
  await waitDialogSettled(page);
  await page.locator('#close-dialog').click();
  await expect(page.locator('#coins')).toHaveText('2');
});
