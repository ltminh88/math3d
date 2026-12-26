// On a phone held sideways VLM's sign steps aside from the cards. The "!" over it, which tells the
// child that VLM has something for them, was cut by the card above it in half of those places.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });

const PLACES = [-8, 0, 6].flatMap((z) => [-8, -2, 4, 10, 16, 22].map((x) => [x, z]));

/** Every place where a card or a button lies over the mark, and in how many the sign stepped aside. */
const marksCut = (page: Page): Promise<{ cut: string[]; aside: number }> =>
  page.evaluate(async (places) => {
    const chrome =
      '.hud-left > *, .bottom-bar > *, #touch-controls > *, #minimap, #interact, .topbar > *';
    const cut: string[] = [];
    let aside = 0;
    for (const [x, z] of places as [number, number][]) {
      window.__game?.teleport(x, z);
      window.__game?.settleCamera();
      for (let i = 0; i < 5; i++) await new Promise((done) => requestAnimationFrame(done));
      const sign = document.getElementById('milo-label') as HTMLElement;
      if (sign.classList.contains('moved-aside')) aside += 1;
      const mark = (sign.querySelector('.milo-dot') as HTMLElement).getBoundingClientRect();
      for (const part of document.querySelectorAll<HTMLElement>(chrome)) {
        const r = part.getBoundingClientRect();
        if (!part.checkVisibility() || r.width === 0) continue;
        const wide = Math.min(mark.right, r.right) - Math.max(mark.left, r.left);
        const high = Math.min(mark.bottom, r.bottom) - Math.max(mark.top, r.top);
        if (wide > 1 && high > 1)
          cut.push(`(${x}, ${z}) ${Math.round(high)} px under ${part.id || part.className}`);
      }
    }
    return { cut, aside };
  }, PLACES);

test('no card lies over the mark on the sign of VLM', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the test sets the size itself');
  await startPlaying(page);
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.setViewportSize({ width: 740, height: 360 });
  await page.waitForTimeout(300);
  const { cut, aside } = await marksCut(page);
  expect(aside, 'places where the sign stepped aside').toBeGreaterThan(5);
  expect(cut).toEqual([]);
});
