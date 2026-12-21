// The bridge quiz is the first dialog every child meets: on a low landscape
// phone the question, the answers, the hint button, the build button and the
// close button must all be on screen together, with nothing to scroll.
import { type Locator, type Page, type TestInfo, test } from '@playwright/test';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const SIZES = [
  { width: 740, height: 360 },
  { width: 844, height: 390 },
  { width: 915, height: 412 },
] as const;

const isTouch = (info: TestInfo) => info.project.use.hasTouch === true;

async function press(target: Locator, touch: boolean): Promise<void> {
  if (touch) await target.tap();
  else await target.click();
}

async function openBridgeQuiz(page: Page, touch: boolean): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await press(page.locator('#play'), touch);
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.teleport(-3, 3.6));
  await expect(page.locator('#interact')).toContainText('Nói chuyện với VLM');
  await press(page.locator('#interact'), touch);
  await press(page.locator('#accept-quest'), touch);
  await expect(page.locator('.answers .answer')).toHaveCount(3);
  await waitDialogSettled(page);
}

/** Everything the child needs, measured in one state of the dialog. */
async function measure(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const problems: string[] = [];
    const content = document.querySelector('#dialog-content');
    if (!content) return ['no #dialog-content'];
    const scroll = content.scrollHeight - content.clientHeight;
    if (scroll > 1) problems.push(`dialog scrolls ${scroll}px`);
    const check = (selector: string, minHeight = 0) => {
      for (const el of document.querySelectorAll(selector)) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        if (r.top < 0 || r.left < 0 || r.bottom > innerHeight || r.right > innerWidth) {
          problems.push(
            `${selector} "${el.textContent?.trim().slice(0, 24)}" outside ` +
              `${Math.round(r.top)}..${Math.round(r.bottom)} of ${innerHeight}`,
          );
        }
        if (r.height < minHeight) {
          problems.push(`${selector} height ${r.height.toFixed(1)} < ${minHeight}`);
        }
        const font = Number.parseFloat(getComputedStyle(el).fontSize);
        if (font < 13) problems.push(`${selector} font ${font}px < 13`);
      }
    };
    check('.question-intro');
    check('.equation');
    check('.answers .answer', 44);
    check('#hint', 44);
    check('#next-question', 44);
    check('#close-dialog', 44);
    const close = document.querySelector('#close-dialog');
    if (close) {
      const r = close.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (!hit || (hit !== close && !close.contains(hit))) {
        problems.push(`close button covered by ${hit?.tagName}.${hit?.className}`);
      }
    }
    return problems;
  });
}

test('the bridge quiz fits a low landscape phone without scrolling', async ({ page }, info) => {
  const touch = isTouch(info);
  for (const size of SIZES) {
    await page.setViewportSize(size);
    await openBridgeQuiz(page, touch);
    const label = `${size.width}x${size.height}`;
    expect(await measure(page), `${label} asking`).toEqual([]);

    const stones = Number(
      ((await page.locator('.equation').textContent()) ?? '').match(/\d+/)?.[0],
    );
    const wrong = page.locator(`.answers .answer:not([data-value="${stones}"])`).first();
    await press(wrong, touch);
    await press(page.locator('#hint'), touch);
    await expect(page.locator('#hint-area')).toBeVisible();
    expect(await measure(page), `${label} wrong + hint`).toEqual([]);

    await press(page.locator(`.answers .answer[data-value="${stones}"]`), touch);
    await expect(page.locator('#next-question')).toBeVisible();
    await expect(page.locator('#next-question')).toContainText('Xây đoạn cầu tiếp theo');
    expect(await measure(page), `${label} answered`).toEqual([]);
  }
});
