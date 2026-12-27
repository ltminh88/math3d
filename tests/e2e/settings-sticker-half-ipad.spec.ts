// Settings and the sticker book in half of a 9.7-inch iPad beside another app: the whole page
// stands in the dialog at once, in both languages, with no scrolling.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';

test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the frames are set by the test itself');
});

const FRAMES = [
  [507, 694],
  [694, 694],
  [748, 720],
  [748, 744],
] as const;

async function openPlaying(page: Page, width: number, height: number, lang: string) {
  await page.addInitScript(
    (l) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: l })),
    lang,
  );
  await page.setViewportSize({ width, height });
  await page.goto('/');
  await page.waitForFunction(() => '__game' in window, undefined, { timeout: 120_000 });
  await page.locator('.profile-card').first().tap();
  await page.locator('#play').tap();
  await expect(page.locator('body')).toHaveClass(/playing/);
}

const scroll = (page: Page) =>
  page.evaluate(() => {
    const content = document.querySelector('#dialog-content');
    return content ? content.scrollHeight - content.clientHeight : 999;
  });

for (const lang of ['vi', 'en'] as const)
  for (const [width, height] of FRAMES)
    test(`half an iPad ${width}x${height} ${lang}: settings and stickers need no scroll`, async ({
      page,
    }) => {
      await openPlaying(page, width, height, lang);
      await page.locator('#settings').tap();
      await waitDialogSettled(page);
      expect(await scroll(page), 'settings').toBeLessThanOrEqual(0);
      await page.locator('#dialog .dialog-close').tap();
      await page.evaluate(() => window.__game?.openStickerBook());
      await waitDialogSettled(page);
      expect(await scroll(page), 'sticker book').toBeLessThanOrEqual(0);
    });
