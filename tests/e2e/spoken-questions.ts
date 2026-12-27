// A device with a Vietnamese voice that makes no sound: it writes down what it is given to say.
import type { Page } from '@playwright/test';

declare global {
  /** What a child would have heard so far, in order; "—" where the voice was cut. */
  var __heard: string[] | undefined;
}

/**
 * Call it before the page loads. An iPad starts to speak only for words given inside a tap, at once
 * and not after something has loaded; from then on others may follow by themselves.
 */
export async function giveTheDeviceAVoice(page: Page, startsInsideATap = false): Promise<void> {
  await page.addInitScript((waitsForATap) => {
    globalThis.__heard = [];
    let mayStart = !waitsForATap;
    let inATap = false;
    const tapped = (): void => {
      inATap = true;
      setTimeout(() => {
        inATap = false;
      });
    };
    addEventListener('click', tapped, { capture: true });
    Object.assign(globalThis, {
      __testSpeech: {
        getVoices: () => [{ lang: 'vi-VN', name: 'Vietnamese', localService: true }],
        speak: ({ text }: { text: string }) => {
          mayStart ||= inATap;
          if (mayStart && text.trim()) globalThis.__heard?.push(text);
        },
        cancel: () => globalThis.__heard?.push('—'),
        addEventListener: () => {},
        removeEventListener: () => {},
      },
    });
  }, startsInsideATap);
}

export const heardSoFar = (page: Page): Promise<string[]> =>
  page.evaluate(() => globalThis.__heard ?? []);
