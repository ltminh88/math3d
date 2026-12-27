// No word a child reads on the grade-1 page or the LOOK guide card is
// smaller than 13px at window widths 320-694, and raising it neither
// overflows the card nor makes the page scroll further.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { openLevel } from './phone-sideways-panel-faults';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'one touch project is enough');
});

const smallWords = (page: import('@playwright/test').Page, root: string) =>
  page.evaluate((selector) => {
    const out: string[] = [];
    for (const el of document.querySelectorAll(`${selector} *`)) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const text = [...el.childNodes]
        .filter((n) => n.nodeType === 3)
        .map((n) => n.textContent?.trim())
        .join(' ')
        .trim();
      if (!text) continue;
      const size = parseFloat(getComputedStyle(el).fontSize);
      if (size < 13) out.push(`${el.className} ${size}px "${text.slice(0, 40)}"`);
    }
    return out;
  }, root);

for (const width of [320, 412, 694])
  test(`grade-1 page at ${width}px: no word under 13px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto('/');
    await page.waitForFunction(() => '__game' in window);
    await page.waitForFunction(
      () =>
        !!(document.querySelector('#profile-picker button') as HTMLElement | null)?.offsetParent,
    );
    await page.locator('#profile-picker button').nth(1).click();
    await page.waitForSelector('#english-home', { state: 'visible' });
    await page.waitForTimeout(1000);
    expect(await smallWords(page, '#english-home')).toEqual([]);
    const overflow = await page.evaluate(() => {
      const home = document.querySelector('#english-home');
      return home ? home.scrollWidth - home.clientWidth : -1;
    });
    expect(overflow).toBeLessThanOrEqual(0);
  });

for (const frame of [
  { width: 320, height: 640 },
  { width: 412, height: 740 },
  { width: 694, height: 740 },
  { width: 694, height: 390 },
])
  test(`LOOK guide at ${frame.width}x${frame.height}: no word under 13px, panel clear`, async ({
    page,
  }) => {
    await page.setViewportSize(frame);
    await openLevel(page, 'look', 'vi');
    expect(await smallWords(page, '.look-guide')).toEqual([]);
    const overlap = await page.evaluate(() => {
      const guide = document.querySelector('.look-guide')?.getBoundingClientRect();
      const panel = document.querySelector('.look-panel')?.getBoundingClientRect();
      if (!guide || !panel) return 'missing';
      return guide.bottom > panel.top &&
        guide.top < panel.bottom &&
        guide.right > panel.left &&
        guide.left < panel.right
        ? `guide ${guide.top}-${guide.bottom} panel ${panel.top}-${panel.bottom}`
        : '';
    });
    expect(overlap).toBe('');
  });
