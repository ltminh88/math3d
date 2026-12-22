// The lesson list on phones held upright: every lesson name is shown whole, in Vietnamese and
// in English. Cut after two lines, "Review multiplication and division…" stood for two
// different lessons. Also: a sticker book tab stays 44 px wide when the device's font is narrow.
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
  test.skip(info.project.name !== 'mobile-pixel', 'the phone frames are set here');
});

const FRAMES = [
  [360, 640],
  [375, 667],
  [390, 844],
  [412, 839],
] as const;

async function start(page: Page): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').tap();
  await expect(page.locator('body')).toHaveClass(/playing/);
}

/** Lesson rows whose name is cut, runs under the stars or leaves the row. */
const badRows = (page: Page) =>
  page.evaluate(() => {
    for (const topic of document.querySelectorAll<HTMLDetailsElement>('.lesson-topic'))
      topic.open = true;
    const rows = [...document.querySelectorAll<HTMLElement>('.lesson-row')];
    const bad = rows.flatMap((row) => {
      const title = row.querySelector<HTMLElement>('.lesson-row__title');
      const end = row.querySelector('.lesson-row__stars, .lesson-row__coming');
      if (!title || !end) return [`${row.textContent}: no name or stars`];
      const range = document.createRange();
      range.selectNodeContents(title);
      const text = range.getBoundingClientRect();
      const box = title.getBoundingClientRect();
      const out: string[] = [];
      if (title.scrollHeight > title.clientHeight + 1) out.push(`${title.textContent}: cut`);
      if (text.bottom > box.bottom + 1) out.push(`${title.textContent}: leaves its box`);
      if (text.right > end.getBoundingClientRect().left) out.push(`${title.textContent}: on stars`);
      if (end.getBoundingClientRect().right > row.getBoundingClientRect().right)
        out.push(`${title.textContent}: stars leave the row`);
      return out;
    });
    return { count: rows.length, bad };
  });

for (const lang of ['vi', 'en'] as const) {
  test(`every lesson name is whole on upright phones (${lang})`, async ({ page }) => {
    await page.addInitScript(
      (value) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: value })),
      lang,
    );
    await page.setViewportSize({ width: 360, height: 640 });
    await start(page);
    await page.locator('#open-lesson').tap();
    await expect(page.locator('.lesson-row').first()).toBeVisible();
    const problems: string[] = [];
    for (const [width, height] of FRAMES) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      const { count, bad } = await badRows(page);
      expect(count).toBe(81);
      problems.push(...bad.map((line) => `${width}x${height} ${line}`));
    }
    expect(problems).toEqual([]);
  });
}

test('a sticker book tab stays 44 px wide in a narrow font', async ({ page }) => {
  await start(page);
  await page.evaluate(() => window.__game?.openStickerBook());
  await expect(page.locator('.sticker-tabs button').first()).toBeVisible();
  await waitDialogSettled(page);
  await page.addStyleTag({ content: '.sticker-tabs button { letter-spacing: -2px; }' });
  const narrow = await page
    .locator('.sticker-tabs button')
    .evaluateAll((tabs) =>
      tabs
        .filter((tab) => tab.getBoundingClientRect().width < 44)
        .map((tab) => `${tab.textContent} ${tab.getBoundingClientRect().width.toFixed(1)}`),
    );
  expect(narrow).toEqual([]);
});
