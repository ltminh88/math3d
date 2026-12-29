// No sign over the world covers another sign's words, wherever the child stands in the
// village: the two LOOK gates' signs overlapped by some 200x34 px, and the meadow sign
// touched the field gate's. Measured on the signs as drawn, both languages, tablet and
// phone sizes; a sign that steps aside to part from another must not jump about either.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 3 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

interface Sign {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

const signsInSight = (page: Page): Promise<Sign[]> =>
  page.evaluate(() =>
    [...document.querySelectorAll('.world-label')]
      .filter((el) => !(el as HTMLElement).hidden)
      .map((el) => {
        const r = el.getBoundingClientRect();
        return {
          id: el.id,
          x: Math.round(r.x),
          y: Math.round(r.y),
          width: r.width,
          height: r.height,
        };
      })
      .filter((one) => one.width > 0 && one.height > 0),
  );

/** Pairs covering each other's words: more than a hair of overlap both ways. */
const covering = (signs: readonly Sign[]): string[] => {
  const pairs: string[] = [];
  for (let i = 0; i < signs.length; i++)
    for (let j = i + 1; j < signs.length; j++) {
      const a = signs[i] as Sign;
      const b = signs[j] as Sign;
      const across = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
      const down = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
      if (across > 1 && down > 1)
        pairs.push(`${a.id} over ${b.id} by ${Math.round(across)}x${Math.round(down)}`);
    }
  return pairs;
};

async function standAt(page: Page, x: number, z: number): Promise<Sign[]> {
  await page.evaluate(([px, pz]) => window.__game?.teleport(px as number, pz as number), [x, z]);
  await page.evaluate(() => window.__game?.settleCamera());
  // Signs step aside a little each frame; wait until none of them is still moving, and
  // none is still sitting unprojected at the corner where the page first drew it.
  let before = '';
  let stills = 0;
  try {
    await expect
      .poll(
        async () => {
          const signs = await signsInSight(page);
          const now = JSON.stringify(signs);
          stills = now === before ? stills + 1 : 0;
          before = now;
          return stills >= 1 && covering(signs).length === 0;
        },
        { timeout: 20_000, intervals: [200] },
      )
      .toBe(true);
  } catch {
    // Fall through: the caller reports which signs still cover each other.
  }
  return signsInSight(page);
}

for (const lang of ['vi', 'en'] as const)
  test(`no village sign covers another (${lang})`, async ({ page }) => {
    if (lang === 'en')
      await page.addInitScript(() =>
        localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' })),
      );
    await page.setViewportSize({ width: 1194, height: 834 });
    await openAs(page, GRADE3_NAME);
    await page.locator('#play').click();
    await expect(page.locator('body')).toHaveClass(/playing/);
    await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
    // Wait until the signs are actually projected, not still at the corner first drawn.
    await page.waitForFunction(() => {
      const el = document.getElementById('milo-label');
      return el && el.style.transform !== '' && !el.hidden;
    });
    const sizes = [
      [1194, 834],
      [834, 1194],
      [1024, 768],
      [768, 1024],
      [1366, 1024],
      [844, 390],
      [390, 844],
    ] as const;
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      // Every standing place on the village bank at the tablet size; a spread of them at
      // the other sizes, where the same signs are squeezed into less room.
      const spots: [number, number][] = [
        // The market and the middle of the Look islet, where the covering was seen.
        [-32, -30],
        [-12, -32],
        ...(width === 1194
          ? [-28, -21, -14, -7, 0].flatMap((x) =>
              [-16, -8, 0, 8, 16].map((z): [number, number] => [x, z]),
            )
          : ([
              [-28, -16],
              [-14, 0],
              [0, -16],
              [0, 16],
              [-7, 8],
            ] as [number, number][])),
      ];
      for (const [x, z] of spots) {
        const signs = await standAt(page, x, z);
        expect(covering(signs), `${lang} ${width}x${height} at ${x},${z}`).toEqual([]);
      }
    }
  });
