// The answer buttons and number keys once lost their stylesheet, and three places showed the
// browser's own grey buttons for two months: the practice dialog, the English questions and the
// step cards of some maths levels. Nothing broke, so no test noticed. Here each of those places is
// opened and every button of the question has to look like the game's: rounded, bold, no browser
// border or grey, and letters that stand out from the face.
import { type Page, test } from '@playwright/test';
import { enterIsland, startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { boot, openPicker } from './lesson-walkthrough-helpers';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the look is the same on every screen');
});

/** What is wrong with the shown buttons under `root`, and how many there are. */
async function buttonFaults(page: Page, root: string): Promise<{ seen: number; faults: string[] }> {
  return page.evaluate((selector) => {
    const light = (color: string): number => {
      const [r = 0, g = 0, b = 0] = (color.match(/[\d.]+/g) ?? []).map(Number).map((v) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const shown = [...document.querySelectorAll<HTMLButtonElement>(`${selector} button`)].filter(
      (b) => b.getBoundingClientRect().height > 0,
    );
    const faults = shown.flatMap((button) => {
      const style = getComputedStyle(button);
      const [ink, face] = [light(style.color), light(style.backgroundColor)];
      const contrast = (Math.max(ink, face) + 0.05) / (Math.min(ink, face) + 0.05);
      const wrong = [
        style.borderTopStyle === 'outset' && 'browser border',
        style.backgroundColor === 'rgb(239, 239, 239)' && 'browser grey',
        Number.parseFloat(style.borderTopLeftRadius) < 8 && 'square corners',
        Number(style.fontWeight) < 700 && 'thin letters',
        !button.disabled && contrast < 4.5 && `letters hard to read (${contrast.toFixed(1)})`,
      ].filter(Boolean);
      return wrong.length ? [`${button.textContent?.trim()}: ${wrong.join(', ')}`] : [];
    });
    return { seen: shown.length, faults };
  }, root);
}

test('the number pad of the practice dialog', async ({ page }) => {
  await boot(page);
  await openPicker(page, true);
  await page.evaluate(() => {
    const row = document.querySelector('button.lesson-row[data-lesson="25"]');
    (row?.closest('details') as HTMLDetailsElement).open = true;
  });
  await page.locator('button.lesson-row[data-lesson="25"]').tap();
  await expect(page.locator('#dialog-content .kit-step-card')).toBeVisible();
  await waitDialogSettled(page);
  const { seen, faults } = await buttonFaults(page, '#dialog-content .kit-step-card');
  expect(seen).toBeGreaterThan(1);
  expect(faults).toEqual([]);
});

test('an English question: its answers, "Nghe", the hint and the check button', async ({
  page,
}) => {
  await startPlaying(page);
  await enterIsland(page, true);
  const { seen, faults } = await buttonFaults(page, '.island-panel');
  expect(seen).toBeGreaterThan(3);
  expect(faults).toEqual([]);
});

test('the step card of a maths level', async ({ page }) => {
  await boot(page);
  await page.evaluate(() =>
    window.__game?.seedProgress({
      bridgeComplete: true,
      completedLevels: ['field', 'forest', 'city', 'tower', 'garden', 'valley', 'workshop'],
    }),
  );
  expect(await page.evaluate(() => window.__game?.enterLevel('cave'))).toBe('entered');
  await expect(page.locator('.cave-panel .kit-step-card')).toBeVisible();
  const { seen, faults } = await buttonFaults(page, '.cave-panel .kit-step-card');
  expect(seen).toBeGreaterThan(1);
  expect(faults).toEqual([]);
});
