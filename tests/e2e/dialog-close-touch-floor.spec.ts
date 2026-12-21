// The shared dialog's close button is the one control a child must always
// find, on every dialog. On short phone frames it keeps a 45 px box; the
// taller comparison frames keep the roomy 44 px circle they already had.
// Sizes are read after the dialog's opening animation settles, so the pop
// scale cannot shrink the reading.
import { test } from '@playwright/test';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const SHORT_FRAMES = [
  { width: 375, height: 667 },
  { width: 360, height: 740 },
  { width: 390, height: 664 },
  { width: 740, height: 360 },
  { width: 844, height: 390 },
] as const;
const COMPARISON_FRAMES = [
  { width: 412, height: 839 },
  { width: 1280, height: 720 },
] as const;

test('the dialog close button keeps its touch floor on short frames', async ({
  page,
}, testInfo) => {
  const press = async (selector: string) => {
    const target = page.locator(selector).first();
    if (testInfo.project.use.hasTouch) await target.tap();
    else await target.click();
  };

  await page.setViewportSize(COMPARISON_FRAMES[0]);
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await press('#play');
  await expect(page.locator('body')).toHaveClass(/playing/);
  await press('#help');
  await expect(page.locator('#dialog')).toHaveAttribute('open', '');
  await waitDialogSettled(page);

  const measure = async (frame: { width: number; height: number }) => {
    await page.setViewportSize(frame);
    return page.evaluate(async () => {
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      const close = document.getElementById('close-dialog') as HTMLElement;
      const r = close.getBoundingClientRect();
      return { width: r.width, height: r.height, top: r.top, right: r.right };
    });
  };

  const small: string[] = [];
  for (const frame of SHORT_FRAMES) {
    const box = await measure(frame);
    const at = `${frame.width}x${frame.height}`;
    if (box.width < 45 || box.height < 45) {
      small.push(
        `${at}: close ${Math.round(box.width * 10) / 10}x${Math.round(box.height * 10) / 10}`,
      );
    }
    if (box.top < 0 || box.right > frame.width) small.push(`${at}: close runs off the frame`);
  }
  expect(small, 'close button under 45 px or off a short frame').toEqual([]);

  for (const frame of COMPARISON_FRAMES) {
    const box = await measure(frame);
    const at = `${frame.width}x${frame.height}`;
    expect(Math.round(box.width), `${at}: close width`).toBe(44);
    expect(Math.round(box.height), `${at}: close height`).toBe(44);
  }
});
