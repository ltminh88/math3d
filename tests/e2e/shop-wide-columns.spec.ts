// On a wide screen the shop takes the width it is given, like the sticker book: the dialog widens
// and the items lie in more columns instead of scrolling beside empty screen, each with its price
// on one line. On a phone held sideways the first items are in sight before anything is scrolled.
import { type Page, test } from '@playwright/test';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'frames are set by hand');
});

async function openShop(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const key = 'aigame3d_multiplication_save';
    if (localStorage.getItem(key) === null)
      localStorage.setItem(
        key,
        JSON.stringify({
          version: 1,
          xp: 30,
          coins: 500,
          bridge: 0,
          questAccepted: false,
          questComplete: false,
          avatar: 'boy',
          table: 0,
          sound: false,
          music: false,
          combo: 0,
          questionStats: {},
          review: [],
          started: true,
        }),
      );
  });
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.teleport(-7, -1.9));
  await expect(page.locator('#interact')).toContainText('Ghé cửa hàng');
  await page.locator('#interact').click();
  await expect(page.locator('.shop-panel')).toBeVisible();
  await waitDialogSettled(page);
}

for (const frame of [
  { width: 1180, height: 820, columns: 4, scroll: 400 },
  { width: 834, height: 1194, columns: 3, scroll: 200 },
  { width: 844, height: 390, columns: 3, scroll: 720 },
  { width: 740, height: 360, columns: 3, scroll: 780 },
  { width: 667, height: 331, columns: 2, scroll: 1160 },
])
  test(`shop lays out in columns at ${frame.width}x${frame.height}`, async ({ page }) => {
    await page.setViewportSize(frame);
    await openShop(page);
    const measured = await page.evaluate(() => {
      const cards = [...document.querySelectorAll<HTMLElement>('.shop-card')];
      const lefts = new Set(cards.map((c) => Math.round(c.getBoundingClientRect().left)));
      const content = document.getElementById('dialog-content') as HTMLElement;
      content.scrollTop = 0;
      const texts = [...document.querySelectorAll<HTMLElement>('.shop-panel *')].filter(
        (el) => el.children.length === 0 && el.textContent?.trim() && !el.closest('svg'),
      );
      const buttons = [...document.querySelectorAll<HTMLElement>('.shop-panel button')];
      const names = [...document.querySelectorAll<HTMLElement>('.shop-card h3, .shop-card strong')];
      const lines = (el: HTMLElement) => {
        const words = document.createRange();
        words.selectNodeContents(el);
        return new Set([...words.getClientRects()].map((r) => Math.round(r.top))).size;
      };
      const firstRow = cards.filter((c) => c.offsetTop === cards[0]?.offsetTop);
      const lowest = Math.max(...firstRow.map((c) => c.getBoundingClientRect().bottom));
      return {
        columns: lefts.size,
        cards: cards.length,
        scroll: content.scrollHeight - content.clientHeight,
        outOfSight: Math.round(lowest - content.getBoundingClientRect().bottom),
        smallestText: Math.min(
          ...texts.map((el) => Number.parseFloat(getComputedStyle(el).fontSize)),
        ),
        smallestButton: Math.min(...buttons.map((el) => el.getBoundingClientRect().height)),
        brokenNames: names
          .filter((el) => el.scrollWidth > el.clientWidth + 1)
          .map((el) => el.textContent),
        pricesInTwoLines: buttons
          .filter((el) => el.matches('.shop-action') && lines(el) > 1)
          .map((el) => el.textContent),
      };
    });
    expect(measured.cards).toBeGreaterThan(4);
    expect(measured.columns).toBeGreaterThanOrEqual(frame.columns);
    expect(measured.scroll).toBeLessThanOrEqual(frame.scroll);
    expect(measured.outOfSight, 'the first row of items').toBeLessThanOrEqual(0);
    expect(measured.smallestText).toBeGreaterThanOrEqual(13);
    expect(measured.smallestButton).toBeGreaterThanOrEqual(44);
    expect(measured.brokenNames).toEqual([]);
    expect(measured.pricesInTwoLines).toEqual([]);
  });
