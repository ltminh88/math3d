// On a phone held sideways the pictures of the sticker book, the very thing a child collects, were
// 16 px high, hardly larger than the letters under them. They keep the size they have on other
// screens on every page of the book, and the first row is still whole when the page opens. Only an
// iPhone under Safari's bars has less: there some names take three lines.
import { test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });

const FRAMES = [
  { width: 667, height: 331, least: 18 },
  { width: 667, height: 375, least: 24 },
  { width: 740, height: 360, least: 24 },
  { width: 844, height: 340, least: 18 },
  { width: 844, height: 390, least: 24 },
];

test('every page of the sticker book shows its pictures at full size', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the frames are set by the test');
  await startPlaying(page);
  const seen = new Set<string>();
  const wrong: string[] = [];
  for (const frame of FRAMES) {
    await page.setViewportSize({ width: frame.width, height: frame.height });
    await page.evaluate(() => window.__game?.openStickerBook());
    await waitDialogSettled(page);
    const tabs = page.locator('#dialog .sticker-tabs button');
    for (let at = 0; at < (await tabs.count()); at++) {
      await tabs.nth(at).tap();
      const { name, picture, over } = await page.evaluate(() => {
        const content = document.getElementById('dialog-content') as HTMLElement;
        const stickers = [...content.querySelectorAll<HTMLElement>('.sticker')];
        const top = Math.min(...stickers.map((sticker) => sticker.getBoundingClientRect().top));
        const row = stickers.filter((sticker) => sticker.getBoundingClientRect().top < top + 2);
        const end = Math.max(...row.map((sticker) => sticker.getBoundingClientRect().bottom));
        const pictures = stickers.map((sticker) => sticker.querySelector('.sticker-emoji'));
        return {
          name: content.querySelector('.sticker-tabs [aria-pressed="true"]')?.textContent ?? '',
          picture: Math.min(
            ...pictures.map((of) => Number.parseFloat(getComputedStyle(of as Element).fontSize)),
          ),
          over: Math.round(end - content.getBoundingClientRect().bottom),
        };
      });
      seen.add(name);
      if (picture < frame.least)
        wrong.push(`${name} ${frame.width}x${frame.height}: ${picture} px`);
      if (over > 1) wrong.push(`${name} ${frame.width}x${frame.height}: row cut by ${over} px`);
    }
    await page.locator('#dialog .dialog-close').tap();
  }
  expect(seen.size, 'pages of the book').toBeGreaterThan(10);
  expect(wrong).toEqual([]);
});
