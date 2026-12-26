// On a phone held sideways VLM's sign, which a child taps to talk, lay half behind the quest card
// on most of a walk. Wherever the child stands it must be in sight, whole and clear of the cards
// and buttons on the screen.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });

/** Walks from west to east: north of the bridge, over it and south of it. */
const WALKS = [
  { width: 740, height: 360, rows: [-8, 0, 6] },
  { width: 844, height: 390, rows: [0] },
];
const COLUMNS = [-8, -2, 4, 10, 16, 22];
/** Far beyond the bridge, where the opened quest card leaves the sign one free place. */
const FAR_OFF = [
  [21, -6],
  [24, -6],
  [27, 0],
];

async function play(page: Page): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
}

/** What is wrong with the sign at each place; an empty list when it can be read and tapped and does
 * not point at a spot where VLM is not. */
const signFaults = (page: Page, places: number[][]) =>
  page.evaluate(async (standings) => {
    const frame = () => new Promise<void>((done) => requestAnimationFrame(() => done()));
    const chrome =
      '.hud-left > *, .bottom-bar > *, #touch-controls > *, #minimap, #interact, .topbar > *';
    const faults: string[] = [];
    for (const [x, z] of standings as [number, number][]) {
      window.__game?.teleport(x, z);
      window.__game?.settleCamera();
      // A button that comes up here is measured a frame later, and the sign moves in the next one.
      for (let i = 0; i < 5; i++) await frame();
      const at = `(${x}, ${z})`;
      const sign = document.getElementById('milo-label');
      if (!sign?.checkVisibility()) {
        faults.push(`${at} no sign`);
        continue;
      }
      const s = sign.getBoundingClientRect();
      // The first step of its transform is the spot over VLM's head that it stands for.
      const [over = 0, foot = 0] = (sign.style.transform.match(/-?[\d.]+/g) ?? []).map(Number);
      const beside = Math.abs((s.left + s.right) / 2 - over) > 2 || Math.abs(s.bottom - foot) > 2;
      const pointer = getComputedStyle(sign, '::after');
      if (beside && pointer.content !== 'none' && pointer.display !== 'none')
        faults.push(`${at} points at the wrong spot`);
      if (s.left < -1 || s.top < -1 || s.right > innerWidth + 1 || s.bottom > innerHeight + 1)
        faults.push(`${at} over the edge`);
      for (const part of document.querySelectorAll<HTMLElement>(chrome)) {
        const r = part.getBoundingClientRect();
        if (!part.checkVisibility() || r.width === 0) continue;
        const wide = Math.min(s.right, r.right) - Math.max(s.left, r.left);
        const high = Math.min(s.bottom, r.bottom) - Math.max(s.top, r.top);
        if (wide > 1 && high > 1) faults.push(`${at} under ${part.id || part.className}`);
      }
    }
    return faults;
  }, places);

test("VLM's sign is whole and clear of the cards wherever the child stands", async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the test sets the size itself');
  await play(page);
  for (const { width, height, rows } of WALKS) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(300);
    const places = rows.flatMap((z) => COLUMNS.map((x) => [x, z]));
    expect(await signFaults(page, places), `${width}x${height}`).toEqual([]);
  }
});

test("VLM's sign finds the free place that the opened quest card leaves", async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the test sets the size itself');
  await play(page);
  await page.setViewportSize({ width: 750, height: 342 });
  await page.locator('#quest-toggle').tap();
  await expect(page.locator('#quest-toggle')).toHaveAttribute('aria-expanded', 'true');
  expect(await signFaults(page, FAR_OFF)).toEqual([]);
});
