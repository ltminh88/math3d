// Which side of a fence a finger means is worked out from the place of the tap in the fence's own
// measures (getScreenCTM), and Safari's engine computes those its own way. In flat triangles the
// wide band of the long side lies over the middle of a short one, so a wrong place shows at once.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { openLevel } from './phone-sideways-panel-faults';

test.skip(({ browserName }) => browserName !== 'webkit', "Safari's engine only");
test.describe.configure({ timeout: SLOW_TEST_MS });

/** Draw 4-7-4, 5-20-20-19, 10-9-18 and 11-11-18. */
const FLAT = [72, 160, 201, 325];

for (const { width, height, crowded } of [
  { width: 1194, height: 834, crowded: false },
  { width: 820, height: 1106, crowded: false },
  { width: 740, height: 360, crowded: true },
])
  test(`a finger walks the side it touches at ${width}x${height}`, async ({ page }) => {
    await openLevel(page, 'workshop', 'vi');
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(300);
    let covered = 0;
    for (const seed of FLAT) {
      // The middle of a line is the middle of its box, whatever the picture's own measures say.
      const middles = await page.evaluate((n) => {
        window.__levelSweep?.present('meas-perimeter-polygon', n, 1);
        document.querySelector('.workshop-fence svg')?.scrollIntoView({ block: 'center' });
        return [...document.querySelectorAll('.workshop-fence .ws-side__hit')].map((line, side) => {
          const box = line.getBoundingClientRect();
          const [x, y] = [box.left + box.width / 2, box.top + box.height / 2];
          const top = document.elementFromPoint(x, y)?.closest<HTMLElement>('.ws-side');
          return { x, y, covered: Number(top?.dataset.side) !== side };
        });
      }, seed);
      expect(middles.length, 'sides of the fence').toBeGreaterThan(2);
      covered += middles.filter((middle) => middle.covered).length;
      for (const [side, { x, y }] of middles.entries()) {
        await page.touchscreen.tap(x, y);
        const walked = middles.slice(0, side + 1).map((_, i) => i);
        await expect(page.locator('.workshop-fence')).toHaveAttribute(
          'data-walked',
          walked.join(','),
        );
      }
    }
    if (crowded) expect(covered, 'sides under the band of another one').toBeGreaterThan(0);
  });
