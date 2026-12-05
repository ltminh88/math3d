// Pins the profile id created at boot, so a spec whose run seed mixes in the profile id
// (lesson runs: lesson, profile id, total attempts) deals the same items on every run.
// Only the first randomUUID call is pinned; later calls (batch ids) stay real.
import type { Page } from '@playwright/test';

export async function pinProfileUuid(page: Page, uuid: string): Promise<void> {
  await page.addInitScript((pinnedUuid: string) => {
    const orig = Crypto.prototype.randomUUID;
    let pinned: string | undefined = pinnedUuid;
    Object.defineProperty(Crypto.prototype, 'randomUUID', {
      value: function (this: Crypto) {
        const id = pinned ?? orig.call(this);
        pinned = undefined;
        return id;
      },
      configurable: true,
    });
  }, uuid);
}
