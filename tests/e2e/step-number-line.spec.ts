// The step number ("1.") sits on the same line as the step question in a
// level panel, as it does in the practice box, instead of on its own line.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

async function enterWorkshop(page: Page): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() =>
    window.__game?.seedProgress({
      bridgeComplete: true,
      completedLevels: ['field', 'forest', 'city', 'tower', 'garden', 'valley'],
    }),
  );
  await page.evaluate(() => window.__game?.teleportToGate('workshop'));
  const interact = page.locator('#interact');
  await expect(interact).toBeVisible();
  await interact.click();
  await expect(page.locator('.workshop-panel')).toBeVisible();
  await page.waitForTimeout(400);
}

test('step number shares the question line in the workshop panel', async ({ page }) => {
  for (const [width, height] of [
    [375, 667],
    [360, 740],
    [412, 839],
  ] as const) {
    await page.setViewportSize({ width, height });
    await enterWorkshop(page);
    const m = await page.evaluate(() => {
      const step = document.querySelector('.workshop-panel .kit-step') as HTMLElement;
      const prompt = step.querySelector('.kit-step__prompt') as HTMLElement;
      const range = document.createRange();
      range.selectNodeContents(prompt);
      const text = range.getClientRects()[0] as DOMRect;
      return {
        stepTop: step.getBoundingClientRect().top,
        promptTop: prompt.getBoundingClientRect().top,
        textTop: text.top,
        textLeft: text.left,
        stepLeft: step.getBoundingClientRect().left,
        fontSize: Number.parseFloat(getComputedStyle(prompt).fontSize),
        prompt: prompt.textContent,
      };
    });
    const label = `${width}x${height} ${JSON.stringify(m)}`;
    expect(m.textTop - m.stepTop, `${label}: question below its number`).toBeLessThanOrEqual(2);
    expect(m.textLeft, `${label}: question starts after the number`).toBeGreaterThan(m.stepLeft);
    expect(m.fontSize, `${label}: question size`).toBe(16);
  }
});
