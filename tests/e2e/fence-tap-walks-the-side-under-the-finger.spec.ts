// The invisible bands round the sides of a fence are a finger wide. In a flat triangle the band of
// the long side also lies over the middle of a short one, and the side drawn last took the tap: a
// child who tapped the side "3" saw the side "5" light up, and "3 +" never came into the sum.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { openLevel } from './phone-sideways-panel-faults';

test.describe.configure({ timeout: SLOW_TEST_MS });

const FRAMES = [
  { width: 740, height: 360 },
  { width: 375, height: 667 },
  { width: 1194, height: 834 },
];

/** Draw 4-7-4, 5-20-20-19, 10-9-18 and 11-11-18: the middle of a short side lies under a long one. */
const FLAT = [72, 160, 201, 325];
const OTHERS = Array.from({ length: 16 }, (_, i) => i + 1);

/** Taps the middle of every side, one after the other; a fault where the walk went elsewhere. */
function walkEveryFenceInPage(seeds: number[]): { shapes: number; faults: string[] } {
  const faults: string[] = [];
  let shapes = 0;
  for (const tier of [1, 2, 3]) {
    for (const seed of seeds) {
      window.__levelSweep?.present('meas-perimeter-polygon', seed, tier as never);
      const fence = document.querySelector<HTMLElement>('.workshop-fence');
      const svg = fence?.querySelector('svg');
      if (!fence || !svg) continue;
      shapes++;
      svg.scrollIntoView({ block: 'center' });
      const toPage = svg.getScreenCTM() as DOMMatrix;
      const lines = [...svg.querySelectorAll<SVGLineElement>('.ws-side__hit')];
      const lengths = [...svg.querySelectorAll('.ws-side-label')].map((l) => l.textContent);
      lines.forEach((line, side) => {
        const [x, y] = [
          (line.x1.baseVal.value + line.x2.baseVal.value) / 2,
          (line.y1.baseVal.value + line.y2.baseVal.value) / 2,
        ];
        const { x: clientX, y: clientY } = new DOMPoint(x, y).matrixTransform(toPage);
        document
          .elementFromPoint(clientX, clientY)
          ?.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1, clientX, clientY }));
        const walked = fence.dataset.walked?.split(',').at(-1);
        if (walked !== String(side) || fence.dataset.walked?.split(',').length !== side + 1)
          faults.push(`${lengths.join(', ')}: side ${side} tapped, walked ${fence.dataset.walked}`);
      });
    }
  }
  return { shapes, faults: faults.slice(0, 12) };
}

test('a tap on the middle of a fence side walks that side', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'one device is enough: it sets its own frames');
  await openLevel(page, 'workshop', 'vi');
  for (const frame of FRAMES) {
    await page.setViewportSize(frame);
    await page.waitForTimeout(300);
    const { shapes, faults } = await page.evaluate(walkEveryFenceInPage, [...FLAT, ...OTHERS]);
    expect(shapes, 'fences looked at').toBeGreaterThan(40);
    expect(faults, `${frame.width}x${frame.height}`).toEqual([]);
  }
});

test('a finger on a short side of a flat triangle walks the short side', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'a phone with touch');
  await page.setViewportSize({ width: 740, height: 360 });
  await openLevel(page, 'workshop', 'vi');
  const middle = await page.evaluate(() => {
    for (let seed = 1; seed < 400; seed++) {
      window.__levelSweep?.present('meas-perimeter-polygon', seed, 1 as never);
      const svg = document.querySelector('.workshop-fence svg') as SVGSVGElement | null;
      const lines = [...(svg?.querySelectorAll<SVGLineElement>('.ws-side__hit') ?? [])];
      if (!svg || lines.length !== 3) continue;
      const toPage = svg.getScreenCTM() as DOMMatrix;
      for (const [side, line] of lines.entries()) {
        const at = new DOMPoint(
          (line.x1.baseVal.value + line.x2.baseVal.value) / 2,
          (line.y1.baseVal.value + line.y2.baseVal.value) / 2,
        ).matrixTransform(toPage);
        const top = document.elementFromPoint(at.x, at.y)?.closest<HTMLElement>('.ws-side');
        if (top && Number(top.dataset.side) !== side) return { x: at.x, y: at.y, side };
      }
    }
    return null;
  });
  expect(middle, 'a side under the band of another one').not.toBeNull();
  if (!middle) return;
  await page.touchscreen.tap(middle.x, middle.y);
  await expect(page.locator('.workshop-fence')).toHaveAttribute('data-walked', `${middle.side}`);
});
