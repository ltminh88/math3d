// A world toast (the greeting after "Chơi", the "Chào mừng đến …" of the area at a gate) stays up
// for 4.2 s; a child who walks straight into the gate must not find it over the level's question.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

test('a level opening hides the toast the world was showing', async ({ page }, info) => {
  const tap = !!info.project.use.hasTouch;
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  const toast = page.locator('#toast');
  await expect(toast).toContainText('Di chuyển đến VLM');

  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.teleportToGate('field'));
  const interact = page.locator('#interact');
  await expect(interact).toContainText('Vào Cổng Cánh Đồng Phép Tính');

  // A world toast hides itself after 4.2 s, so a slow level load could hide it with no help.
  // Let its timer run out, then put it back with no timer behind it: only the level opening
  // can hide it now.
  await expect(toast).toBeHidden({ timeout: 10_000 });
  await page.evaluate(() => {
    const el = document.getElementById('toast');
    if (el) el.hidden = false;
  });
  await expect(toast).toBeVisible();

  if (tap) await interact.tap();
  else await interact.click();
  await expect(page.locator('.field-panel')).toBeVisible();
  await expect(toast).toBeHidden();
});
