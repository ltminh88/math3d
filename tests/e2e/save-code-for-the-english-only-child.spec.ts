// The child who only learns English opens on the English home and never sees the start screen,
// where a save code is entered: a parent enters it in that child's settings. The code of a first
// tablet brings the stars to a second one, behind the parent PIN, and the other child keeps
// theirs. The two save-code buttons share one row, so the settings do not grow.
import { type Page, test } from '@playwright/test';
import { expect, pickProfile, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { passParentPin } from './save-code-pin-helper';
import { expectEnglishHomeOnly, GRADE1_NAME, GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ browserName: _ }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'the frames are set here');
});

const ENTER = '#settings-enter-save-code';

async function openSettings(page: Page): Promise<void> {
  await page.locator('#settings').tap();
  await waitDialogSettled(page);
}

const starsOf = (page: Page) =>
  page.evaluate(() => window.__game?.snapshot()?.levelProgress.island?.stageStars ?? []);

test('a code of the first tablet brings the stars to the second one', async ({ browser }) => {
  const errors: string[] = [];
  const tablet = async (): Promise<Page> => {
    const context = await browser.newContext({
      locale: 'vi-VN',
      viewport: { width: 834, height: 1194 },
      hasTouch: true,
    });
    const page = await context.newPage();
    page.on('pageerror', (e) => errors.push(String(e)));
    return page;
  };

  const first = await tablet();
  await openAs(first, GRADE1_NAME);
  await expectEnglishHomeOnly(first);
  await first.evaluate(() => window.__game?.seedStageProgress('island', [3, 2]));
  await openSettings(first);
  await first.locator('#export-save-code').tap();
  const code = await first.locator('#save-code-output').inputValue();
  await first.context().close();

  const second = await tablet();
  await openAs(second, GRADE1_NAME);
  await expectEnglishHomeOnly(second);
  expect(await starsOf(second)).toEqual([]);
  await openSettings(second);
  await second.locator(ENTER).tap();
  await expect(second.locator('#import-target')).toContainText(GRADE1_NAME);
  await second.locator('#save-code-input').fill(code);
  await second.locator('#save-code-confirm').tap();
  await passParentPin(second);
  await expect(second.locator('#dialog')).not.toHaveAttribute('open', '');
  await expect(second.locator('#toast')).toContainText('Đã nhập tiến trình từ mã lưu.');
  await expectEnglishHomeOnly(second);
  expect(await starsOf(second)).toEqual([3, 2]);
  const card = second.locator('.english-home-card[data-stage="1"] .english-home-card-stars');
  await expect(card, 'the home shows the stars at once').toHaveText('★★★');

  // The other child still has an empty start, and enters a code there.
  await openSettings(second);
  await second.locator('#switch-player').tap();
  await pickProfile(second, GRADE3_NAME);
  await expect(second.locator('#import-save-code')).toBeVisible();
  expect(await starsOf(second)).toEqual([]);
  await openSettings(second);
  await expect(second.locator(ENTER)).toHaveCount(0);
  await second.context().close();
  expect(errors).toEqual([]);
});

test('the two save-code buttons share a row and the settings do not grow', async ({ page }) => {
  await openAs(page, GRADE1_NAME);
  await openSettings(page);
  for (const [width, height] of [
    [834, 1194],
    [1194, 834],
    [1133, 670],
    [1024, 694],
    [390, 664],
    [375, 553],
    [320, 568],
    [844, 340],
    [667, 331],
  ] as const)
    await test.step(`${width}x${height}`, async () => {
      await page.setViewportSize({ width, height });
      const seen = await page.evaluate((enter) => {
        const box = (selector: string) =>
          (document.querySelector(selector) as HTMLElement).getBoundingClientRect();
        const [out, into, save] = ['#export-save-code', enter, '#save-now'].map(box) as [
          DOMRect,
          DOMRect,
          DOMRect,
        ];
        const content = document.querySelector('#dialog-content') as HTMLElement;
        const cut = [...document.querySelectorAll<HTMLElement>(`#export-save-code, ${enter}`)];
        return {
          sameRow: Math.abs(out.top - into.top) < 1 && into.left >= out.right,
          asWideAsTheOthers:
            Math.abs(out.left - save.left) < 1 && Math.abs(into.right - save.right) < 1,
          lowest: Math.min(out.height, into.height),
          cut: cut.filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.id),
          scrolls: content.scrollHeight - content.clientHeight,
        };
      }, ENTER);
      expect(seen.sameRow, 'side by side').toBe(true);
      expect(seen.asWideAsTheOthers, 'as wide as the buttons above').toBe(true);
      expect(seen.lowest).toBeGreaterThanOrEqual(44);
      expect(seen.cut, 'words cut').toEqual([]);
      if (width > 700 && height > 600) expect(seen.scrolls).toBeLessThanOrEqual(1);
    });
});
