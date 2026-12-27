// A device with a Vietnamese voice that makes no sound: it writes down what it is given to say.
import type { Page } from '@playwright/test';

declare global {
  /** What a child would have heard so far, in order; "—" where the voice was cut. */
  var __heard: string[] | undefined;
}

/** Call it before the page loads. */
export async function giveTheDeviceAVoice(page: Page): Promise<void> {
  await page.addInitScript(() => {
    globalThis.__heard = [];
    Object.assign(globalThis, {
      __testSpeech: {
        getVoices: () => [{ lang: 'vi-VN', name: 'Vietnamese', localService: true }],
        speak: ({ text }: { text: string }) => {
          if (text.trim()) globalThis.__heard?.push(text);
        },
        cancel: () => globalThis.__heard?.push('—'),
        addEventListener: () => {},
        removeEventListener: () => {},
      },
    });
  });
}

export const heardSoFar = (page: Page): Promise<string[]> =>
  page.evaluate(() => globalThis.__heard ?? []);
