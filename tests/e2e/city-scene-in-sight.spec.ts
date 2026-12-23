// The city's scene on every low or narrow screen: the houses with their numbers, the parcels with
// their sums and the building whose windows are counted stand in the part of the screen that the
// cards leave free, and no label lies on another, so the child can read and reach each of them.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(!(info.project.name in FRAMES), 'the frames are set by the test itself');
});

interface Frame {
  width: number;
  height: number;
  /** Strips a notched screen reserves on the left and right (CSS px). */
  notch?: number;
}
const FRAMES: Record<string, Frame[]> = {
  'mobile-pixel': [
    { width: 375, height: 553 },
    { width: 360, height: 640 },
    { width: 375, height: 667 },
    { width: 390, height: 844 },
    { width: 667, height: 375 },
    { width: 844, height: 390, notch: 47 },
    { width: 1024, height: 768 },
    { width: 768, height: 1024 },
    // Phones and iPads held sideways while Safari shows its bars.
    { width: 667, height: 331 },
    { width: 812, height: 325, notch: 50 },
    { width: 852, height: 343, notch: 59 },
    { width: 1024, height: 694 },
    { width: 1133, height: 670 },
  ],
  // Windows on laptops: with a mouse the answer cards show their keys, too.
  'desktop-chromium': [
    { width: 1280, height: 720 },
    { width: 1366, height: 650 },
    { width: 1440, height: 900 },
  ],
};
const frames = (): Frame[] => FRAMES[test.info().project.name] ?? [];

/** The last stage takes turns: a delivery, a building, a parcel to find. */
async function openCity(page: Page): Promise<(frame: Frame) => Promise<void>> {
  await startPlaying(page);
  await page.evaluate(async () => {
    const levels = ['field', 'forest'];
    window.__game?.seedProgress({ bridgeComplete: true, completedLevels: levels });
    await window.__game?.seedStageProgress('city', [2, 2, 2, 2, 2]);
    window.__game?.enterLevel('city' as never);
  });
  await expect(page.locator('.city-panel')).toBeVisible();
  const cdp = await page.context().newCDPSession(page);
  return async ({ width, height, notch = 0 }) => {
    await cdp.send('Emulation.setSafeAreaInsetsOverride', {
      insets: { left: notch, right: notch, bottom: notch ? HOME_BAR : 0 },
    });
    await page.setViewportSize({ width, height });
    // The canvas takes its new size in one frame, the street its new place in the next.
    await page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
    );
  };
}

/** Strips a notched screen reserves under the scene for its home bar (CSS px). */
const HOME_BAR = 21;
/** The cutout of an Android phone, which is reported on one side only (CSS px). */
const NOTCH = 48;

/** Everything of the scene that is cut off, under the notch or behind a card, and labels on each
 *  other. */
const hiddenParts = (page: Page, side = 0): Promise<string[]> =>
  page.evaluate(
    ({ side, home }) => {
      const cards = ['.level-leave', '.level-zoom', '.city-guide', '.city-progress', '.city-panel']
        .map((name) => ({ name, box: document.querySelector(name)?.getBoundingClientRect() }))
        .filter(({ box }) => box && box.height > 0);
      const reach = (a: DOMRect, b: DOMRect): number =>
        Math.min(a.right - b.left, b.right - a.left, a.bottom - b.top, b.bottom - a.top);
      const faults: string[] = [];
      const check = (name: string, box: DOMRect): void => {
        const { left, top, right, bottom } = box;
        if (left < side || top < 0 || right > innerWidth - side || bottom > innerHeight - home)
          faults.push(`${name} leaves the screen or lies under the notch`);
        for (const card of cards)
          if (reach(box, card.box as DOMRect) > 1) faults.push(`${name} is behind ${card.name}`);
      };
      const chips = [...document.querySelectorAll('.city-chip')].map((chip) => ({
        name: `"${chip.textContent}"`,
        box: chip.getBoundingClientRect(),
      }));
      chips.forEach(({ name, box }, i) => {
        check(name, box);
        for (const other of chips.slice(i + 1))
          if (reach(box, other.box) > 1) faults.push(`${name} lies on ${other.name}`);
      });
      const city = window.__city;
      const round = city?.state();
      const count = document.querySelector('.city-count')?.textContent ?? '';
      const floors = Number(/\/(\d+)/.exec(count)?.[1] ?? 0);
      const kinds: Record<string, string[]> = {
        deliver: ['house:0', 'house:1', 'house:2', 'house:3', 'parcel:0'],
        reverse: ['house:1', 'parcel:0', 'parcel:1', 'parcel:2'],
        windows: Array.from({ length: floors }, (_, i) => [
          `floor:${i}`,
          `window:${i}:0`,
          `window:${i}:${(round?.table ?? 1) - 1}`,
        ]).flat(),
      };
      for (const id of kinds[round?.kind ?? ''] ?? []) {
        const at = city?.point(id);
        if (at) check(id, new DOMRect(at.x - 4, at.y - 4, 8, 8));
        else faults.push(`${id} is missing`);
      }
      return faults;
    },
    { side, home: side ? HOME_BAR : 0 },
  );

const kindOf = (page: Page) => page.evaluate(() => window.__city?.state().kind ?? '');

async function answer(page: Page): Promise<void> {
  const round = await page.evaluate(() => window.__city?.state());
  if (round?.kind === 'windows') {
    const pad = page.locator('.city-panel .kit-pad');
    for (const digit of String(round.product))
      await pad.getByRole('button', { name: digit, exact: true }).click();
    await pad.getByRole('button', { name: 'Xong' }).click();
  } else {
    await page.locator(`.city-choices [data-value="${round?.product}"]`).click();
  }
  await expect(page.locator('.city-next')).toBeVisible();
  // The parcel glides to its door.
  await page.waitForTimeout(700);
}

for (const [index, kind] of ['deliver', 'windows', 'reverse'].entries())
  test(`${kind}: everything the child looks at is in the open, with every hint`, async ({
    page,
  }) => {
    const show = await openCity(page);
    for (let i = 0; i < index; i++) {
      await answer(page);
      await page.locator('.city-next').click();
    }
    await expect.poll(() => kindOf(page)).toBe(kind);
    const found: string[] = [];
    const look = async (state: string): Promise<void> => {
      for (const frame of frames()) {
        await show(frame);
        const faults = await hiddenParts(page, frame.notch);
        found.push(...faults.map((f) => `${frame.width}x${frame.height} ${state}: ${f}`));
      }
    };
    await look('asked');
    for (const rung of [1, 2, 3]) {
      await page.locator('.city-hint-button').click();
      if (rung > 1) await look(`hint ${rung}`);
    }
    await answer(page);
    await look('solved');
    expect(found).toEqual([]);
  });

test('a phone turned by half a turn has its notch on the other side', async ({ page }) => {
  test.skip(test.info().project.name !== 'mobile-pixel', 'phones only');
  await page.setViewportSize({ width: 915, height: 412 });
  const cdp = await page.context().newCDPSession(page);
  const notch = (left: number, right: number) =>
    cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { left, right } });
  await notch(NOTCH, 0);
  await openCity(page);
  const firstHouse = () => page.evaluate(() => Math.round(window.__city?.point('house:0')?.x ?? 0));
  // The street takes its place a moment after the cards, so it has to stand still first.
  let before = Number.NaN;
  await expect
    .poll(async () => {
      const last = before;
      before = await firstHouse();
      return before === last && (await hiddenParts(page)).length === 0;
    })
    .toBe(true);
  await notch(0, NOTCH);
  await expect.poll(async () => before - (await firstHouse())).toBeGreaterThan(NOTCH / 2);
  await expect.poll(() => hiddenParts(page)).toEqual([]);
});

test('the numbers stay over their houses when the child zooms', async ({ page }) => {
  await openCity(page);
  const apart = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('.city-chip--house')].map((chip, i) => {
        const { left, width } = chip.getBoundingClientRect();
        return Math.round(
          Math.abs(left + width / 2 - (window.__city?.point(`house:${i}`)?.x ?? 0)),
        );
      }),
    );
  // Doors stand a little nearer than roofs, so the outer ones are a few pixels further apart.
  const before = await apart();
  await page.locator('.level-zoom button').first().click();
  await expect
    .poll(async () => (await apart()).every((d, i) => d <= (before[i] ?? 0) + 6))
    .toBe(true);
});
