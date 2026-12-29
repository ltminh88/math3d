// No sign over the world covers another sign's words, wherever the child stands in the
// village: the two LOOK gates' signs overlapped by some 200x34 px, and the meadow sign
// touched the field gate's. Measured on the signs as drawn, both languages, tablet and
// phone sizes; a sign that steps aside to part from another must not jump about either.
import { type Page, test } from '@playwright/test';
import { allRegions } from '../../src/config/expansion-region-lookup';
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
  /** How far it stands from its own place: its own lift does not count as moving. */
  dy: number;
}

/** Lifts that are part of a sign's own place, not a step aside. */
const OWN_LIFT: Record<string, number> = { 'gate-garden-label': -56, 'bridge-label': 15 };

const signsInSight = async (page: Page): Promise<Sign[]> => {
  const signs = await page.evaluate(() =>
    [...document.querySelectorAll('.world-label')]
      // A sign faded past reading is nobody's words to cover, and pushes nobody.
      .filter(
        (el) => !(el as HTMLElement).hidden && Number((el as HTMLElement).style.opacity) >= 1 / 3,
      )
      .map((el) => {
        const r = el.getBoundingClientRect();
        const lifts = [
          ...(el as HTMLElement).style.transform.matchAll(/translateY\((-?[\d.]+)px\)/g),
        ];
        return {
          id: el.id,
          x: Math.round(r.x),
          y: Math.round(r.y),
          width: r.width,
          height: r.height,
          dy: lifts.reduce((sum, m) => sum + Number(m[1]), 0),
        };
      })
      .filter((one) => one.width > 0 && one.height > 0),
  );
  return signs.map((one) => ({ ...one, dy: one.dy - (OWN_LIFT[one.id] ?? 0) }));
};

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

/** Signs standing too far from home, or moved with nothing in their own place. */
const straying = (signs: readonly Sign[]): string[] => {
  const faults: string[] = [];
  for (const sign of signs) {
    if (Math.abs(sign.dy) > 80)
      faults.push(`${sign.id} stands ${Math.round(sign.dy)} px from home`);
    if (Math.abs(sign.dy) <= 1) continue;
    // Its own place, with the sideways air a sign needs before it walks back home.
    const home = {
      x: sign.x - 12,
      y: sign.y - sign.dy,
      width: sign.width + 24,
      height: sign.height,
    };
    const blocked = signs.some(
      (other) =>
        other.id !== sign.id &&
        Math.min(home.x + home.width, other.x + other.width) - Math.max(home.x, other.x) > 1 &&
        Math.min(home.y + home.height, other.y + other.height) - Math.max(home.y, other.y) > 1,
    );
    if (!blocked)
      faults.push(`${sign.id} moved ${Math.round(sign.dy)} px with nothing in its place`);
  }
  return faults;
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
          return stills >= 2 && covering(signs).length === 0 && straying(signs).length === 0;
        },
        { timeout: 20_000, intervals: [100] },
      )
      .toBe(true);
  } catch {
    // Fall through: the caller reports which signs still cover each other.
  }
  return signsInSight(page);
}

for (const lang of ['vi', 'en'] as const)
  test(`no village sign covers another (${lang})`, async ({ page }) => {
    await page.addInitScript((language) => {
      Object.assign(globalThis, { __LOOK_WB_READY__: true, __LOOK_EX_READY__: true });
      if (language === 'en')
        localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' }));
    }, lang);
    await page.setViewportSize({ width: 1194, height: 834 });
    await openAs(page, GRADE3_NAME);
    await page.locator('#play').click();
    await expect(page.locator('body')).toHaveClass(/playing/);
    await page.evaluate(() =>
      window.__game?.seedProgress({
        bridgeComplete: true,
        completedLevels: [
          'field',
          'forest',
          'city',
          'tower',
          'garden',
          'valley',
          'workshop',
          'cave',
          'market',
          'numberfort',
          'island',
          'look',
        ],
      }),
    );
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
      // The middle of every region at the tablet size, with a few places off to the side
      // of some of them; a spread of places at the other sizes, where the same signs are
      // squeezed into less room. The market and the middle of the Look islet, where the
      // covering was seen, are among them at every size.
      const centres = allRegions().map(({ center: [x, z] }): [number, number] => [x, z]);
      const spots: [number, number][] =
        width === 1194
          ? [
              ...centres,
              ...centres
                .filter((_, i) => i % 5 === 0)
                .map(([x, z]): [number, number] => [x + 4, z + 3]),
            ]
          : [
              [-32, -30],
              [-12, -32],
              [-28, -16],
              [-14, 0],
              [0, -16],
            ];
      for (const [x, z] of spots) {
        const signs = await standAt(page, x, z);
        expect(
          [...covering(signs), ...straying(signs)],
          `${lang} ${width}x${height} at ${x},${z}`,
        ).toEqual([]);
      }
    }
  });
