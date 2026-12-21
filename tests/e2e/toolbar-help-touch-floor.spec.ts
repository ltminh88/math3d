// The bottom toolbar's help button is a 44 px icon button, but on narrow upright phones
// the toolbar squeezes its children and the help button shrank to 39-42 px wide (the
// labelled buttons beside it wrap instead). It must keep its full 44 x 44 px.
import { test } from '@playwright/test';
import { expect, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });

const FRAMES = [
  { width: 360, height: 740 },
  { width: 375, height: 667 },
  { width: 390, height: 664 },
  { width: 412, height: 839 },
] as const;

test('the toolbar help button stays 44 px wide on narrow phones', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-pixel', 'frames are resized inside the test');
  await page.setViewportSize(FRAMES[3]);
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').tap();
  await expect(page.locator('body')).toHaveClass(/playing/);
  const small: string[] = [];
  for (const frame of FRAMES) {
    await page.setViewportSize(frame);
    const box = await page.evaluate(async () => {
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      const help = document.getElementById('help') as HTMLElement;
      const r = help.getBoundingClientRect();
      return { width: r.width, height: r.height, right: r.right };
    });
    const at = `${frame.width}x${frame.height}`;
    if (box.width < 44 || box.height < 44) {
      small.push(`${at}: help ${Math.round(box.width)}x${Math.round(box.height)}`);
    }
    if (box.right > frame.width) small.push(`${at}: help runs past the right edge`);
  }
  expect(small, 'help button under 44 px or off the frame').toEqual([]);
});
