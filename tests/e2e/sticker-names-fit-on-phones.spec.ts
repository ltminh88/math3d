// The name under every sticker stays inside its card on the narrowest phones with three stickers
// in a row, and takes at most four lines: a longer one pushes its whole row apart.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the frame is set by the test itself');
});

for (const lang of ['vi', 'en'] as const)
  test(`every sticker's name fits its card, ${lang}`, async ({ page }) => {
    await page.addInitScript((l) => {
      localStorage.setItem('math3d.settings', JSON.stringify({ lang: l }));
    }, lang);
    await openAs(page, GRADE3_NAME);
    await page.locator('#play').tap();
    await expect(page.locator('body')).toHaveClass(/playing/);
    await page.setViewportSize({ width: 360, height: 640 });
    await page.evaluate(() => window.__game?.openStickerBook());
    await waitDialogSettled(page);

    const names = await page.evaluate(() => {
      const tabs = () => [...document.querySelectorAll<HTMLElement>('.sticker-tabs button')];
      return tabs().flatMap((_tab, i) => {
        tabs()[i]?.click();
        return [...document.querySelectorAll('.sticker')].map((sticker) => {
          const text = document.createRange();
          text.selectNodeContents(sticker.querySelector('.sticker-name') ?? sticker);
          const lines = [...text.getClientRects()];
          const card = sticker.getBoundingClientRect();
          return {
            name: text.toString(),
            room: Math.min(
              ...lines.map((line) => Math.min(line.left - card.left, card.right - line.right)),
            ),
            lines: new Set(lines.map((line) => Math.round(line.top))).size,
          };
        });
      });
    });
    expect(names.length, 'the pages were read').toBeGreaterThan(200);
    expect(names.filter(({ room, lines }) => room < 1 || lines > 4)).toEqual([]);
  });
