// Importing a save code sits behind the parent PIN: on a fresh device the parent sets the
// PIN twice and the code imports; later a wrong PIN and a cancel change nothing (the pasted
// code stays in the box), and the right PIN reaches the overwrite question. By touch, on a
// tablet.
import { type Page, test } from '@playwright/test';
import { decodeSaveV1 } from '../../src/save/save-storage';
import type { SaveV1 } from '../../src/save/save-types';
import { encodeSaveCode } from '../../src/store/save-code-codec';
import {
  expect,
  expectHud,
  LIVE_SAVE_QUEST_COMPLETE,
  QUEST_COMPLETE_HUD,
  SLOW_TEST_MS,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const PIN = '0582';
const liveCode = encodeSaveCode(
  decodeSaveV1(LIVE_SAVE_QUEST_COMPLETE, { cap: false }) as SaveV1,
  {},
);

async function tapPin(page: Page, pin: string): Promise<void> {
  for (const digit of pin) await page.locator(`.pin-key[data-digit="${digit}"]`).tap();
  await expect(page.locator('.pin-dot.filled')).toHaveCount(4);
  await page.locator('[data-action="pin-ok"]').tap();
}

async function pasteAndConfirm(page: Page): Promise<void> {
  await page.locator('#import-save-code').tap();
  await page.locator('#save-code-input').fill(liveCode);
  await page.locator('#save-code-confirm').tap();
}

test('a save code imports only after the parent PIN, by touch on a tablet', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'tablet touch flow');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/');
  await waitForStoreBoot(page);

  // No PIN on this device yet: set it twice, then the code imports.
  await pasteAndConfirm(page);
  await expect(page.locator('#shop-pin-title')).toHaveText('Đặt mã PIN phụ huynh mới (4 số)');
  await tapPin(page, PIN);
  await expect(page.locator('#shop-pin-title')).toHaveText('Nhập lại mã PIN mới');
  await tapPin(page, PIN);
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
  await expectHud(page, QUEST_COMPLETE_HUD);

  // A wrong PIN imports nothing; cancelling returns to the paste box, code intact.
  await pasteAndConfirm(page);
  await expect(page.locator('#shop-pin-title')).toHaveText('Nhập mã PIN phụ huynh');
  await tapPin(page, '1111');
  await expect(page.locator('.shop-status')).toHaveText('Sai mã PIN. Còn 4 lần thử.');
  await page.locator('[data-action="pin-cancel"]').tap();
  await expect(page.locator('#save-code-input')).toHaveValue(liveCode);
  await expectHud(page, QUEST_COMPLETE_HUD);

  // The right PIN goes on to the overwrite question, as before.
  await page.locator('#save-code-confirm').tap();
  await tapPin(page, PIN);
  await expect(page.locator('#dialog-title')).toHaveText('Ghi đè tiến độ hiện tại?');
  await page.locator('#overwrite-no').tap();
  expect(errors).toEqual([]);
});
