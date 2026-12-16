// Passing the parent-PIN gate in front of a save-code import: a device with no PIN yet
// sets one twice, a device that already has one just verifies it. The PIN is the same
// non-trivial one the gift-delivery spec uses.
import type { Page } from '@playwright/test';
import { expect } from './legacy-live-save-fixtures';

const PIN = '0582';

async function typePin(page: Page): Promise<void> {
  for (const digit of PIN) await page.locator(`.pin-key[data-digit="${digit}"]`).click();
  await expect(page.locator('.pin-dot.filled')).toHaveCount(4);
  await page.locator('[data-action="pin-ok"]').click();
}

export async function passParentPin(page: Page): Promise<void> {
  const title = page.locator('#shop-pin-title');
  await expect(title).toBeVisible();
  const setting = /Đặt mã PIN|Set a new parent PIN/.test((await title.textContent()) ?? '');
  await typePin(page);
  if (setting) {
    await expect(title).toHaveText(/Nhập lại mã PIN mới|Enter the new PIN again/);
    await typePin(page);
  }
  await expect(title).toBeHidden();
}
