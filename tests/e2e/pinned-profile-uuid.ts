import type { Page } from '@playwright/test';

/** A fixed id for the profile created at boot, so a seeded deal (lesson review) is the same every run. */
export const PINNED_PROFILE_UUID = '00000000-0000-4000-8000-000000000005';

/** Crypto.prototype with the pinned-UUID override state. */
type PinnedCryptoPrototype = Crypto & { __pinnedUuid?: string };

/**
 * Gives the pinned id to the first `crypto.randomUUID()` call only: the profile created at boot.
 * Later ids (the second child's profile, session batches) stay random, since the store dedupes
 * by them.
 */
export async function pinProfileUuid(page: Page, uuid = PINNED_PROFILE_UUID): Promise<void> {
  await page.addInitScript((pinned: string) => {
    const proto = Crypto.prototype as unknown as PinnedCryptoPrototype;
    const orig = Crypto.prototype.randomUUID as (this: Crypto) => string;
    proto.__pinnedUuid = pinned;
    Object.defineProperty(Crypto.prototype, 'randomUUID', {
      value: function (this: Crypto) {
        const p = Crypto.prototype as unknown as PinnedCryptoPrototype;
        const id = p.__pinnedUuid ?? orig.call(this);
        delete p.__pinnedUuid;
        return id;
      },
      configurable: true,
    });
  }, uuid);
}
