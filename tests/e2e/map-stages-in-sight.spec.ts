// The world map's stage list on a phone: after choosing a place (and after
// switching gate on the LOOK islet) the block being learned and at least
// three stage rows (two on a low phone and sideways) are in sight without
// scrolling, the gate switches and the enter button stay in the panel, and
// nothing is cut off or scrolls but the stage list. The map stays in sight
// too, also when a child opens it standing at a gate, and a place still shut
// says in the same panel how to open it.
import { type Page, test } from '@playwright/test';
import { allRegions } from '../../src/config/expansion-region-lookup';
import { computeWorldMapView, mapShowsLabels } from '../../src/map/map-view-transform';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'phone frames, a touch screen');
});

/** `wholeMap`: the panel lies on no place. A low upright phone has no room for that. */
const FRAMES = [
  { width: 412, height: 839, rows: 3, wholeMap: true },
  { width: 390, height: 664, rows: 2, wholeMap: false },
  { width: 375, height: 553, rows: 2, wholeMap: false },
  { width: 320, height: 568, rows: 2, wholeMap: false },
  { width: 844, height: 390, rows: 2, wholeMap: true },
  { width: 740, height: 360, rows: 2, wholeMap: true },
  // Half of an 11-inch iPad beside another app: wide for its height.
  { width: 592, height: 810, rows: 2, wholeMap: true },
] as const;

async function startPlaying(page: Page): Promise<void> {
  await page.goto('/');
  await page.waitForFunction(() => '__game' in window, undefined, { timeout: 120_000 });
  await page.locator('.profile-card').first().tap();
  await page.locator('#play').tap();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
}

async function openMap(page: Page): Promise<void> {
  await page.locator('#open-map').tap();
  await expect(page.locator('#world-map')).toBeVisible();
  await page
    .locator('#world-map')
    .evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)));
}

async function choose(page: Page, selector: string): Promise<void> {
  await page.locator(selector).tap();
  await page.waitForTimeout(300);
}

/** The places that lie under the panel with their middle, or with the name written below it. */
async function placesUnderThePanel(page: Page): Promise<string[]> {
  const size = page.viewportSize();
  const panel = await page.locator('.map-panel').boundingBox();
  if (!size || !panel) throw new Error('no map panel');
  const view = computeWorldMapView(size.width, size.height);
  // The foot of a name, from the middle of its place: map-name-pill.ts.
  const name = mapShowsLabels(size.width, size.height) ? 32 : 0;
  return allRegions()
    .filter(({ center: [x, z] }) => {
      const left = size.width / 2 + (x - view.cx) * view.scale;
      const top = size.height / 2 + (z - view.cz) * view.scale;
      return (
        left > panel.x &&
        left < panel.x + panel.width &&
        top + name > panel.y &&
        top < panel.y + panel.height
      );
    })
    .map(({ id }) => id);
}

interface Sight {
  visRows: number;
  blockInPanel: boolean;
  /** The panel, or the part under the places, holds more than it shows. */
  cutOff: boolean;
  enterInPanel: boolean | null;
  currentSwitchInPanel: boolean | null;
  smallestRow: number;
  smallestHint: number | null;
  nameInPanel: boolean;
  regionsInPanel: boolean;
  chosenPlaceInRow: boolean;
  placeRowSaysMore: boolean;
  chosenSwitchInRow: boolean | null;
  switchRowSaysMore: boolean | null;
  /** The place's name is written whole and the close button lies on no other button: each is what
      went wrong, or nothing. */
  faults: string[];
}

const sight = (page: Page): Promise<Sight> =>
  page.evaluate(() => {
    const panel = document.querySelector('.map-panel');
    if (!panel) throw new Error('no map panel');
    const pb = panel.getBoundingClientRect();
    const inside = (b: DOMRect) => b.top >= pb.top - 1 && b.bottom <= pb.bottom + 1;
    const list = document.querySelector('.map-replay-list')?.getBoundingClientRect() ?? pb;
    const rows = [...document.querySelectorAll('.map-replay-stage')];
    const vis = rows.filter((row) => {
      const r = row.getBoundingClientRect();
      return inside(r) && r.top >= list.top - 1 && r.bottom <= list.bottom + 1;
    });
    const block = document.querySelector('.map-stage-block.current .map-stage-block-title');
    const enter = document.querySelector('.map-enter');
    const current = document.querySelector('.map-level-switch.current');
    const hints = [...document.querySelectorAll('.map-replay-stage small')];
    const rowState = (chosen: Element | null) => {
      if (!chosen?.parentElement) return null;
      const row = chosen.parentElement;
      const rb = row.getBoundingClientRect();
      const cb = chosen.getBoundingClientRect();
      const kids = [...row.children].map((k) => k.getBoundingClientRect());
      const cut = kids.some(
        (b) =>
          (b.left < rb.left - 1 && b.right > rb.left + 1) ||
          (b.left < rb.right - 1 && b.right > rb.right + 1),
      );
      return {
        inRow: cb.left >= rb.left - 1 && cb.right <= rb.right + 1,
        saysMore: cut || kids.every((b) => b.left >= rb.left - 1 && b.right <= rb.right + 1),
      };
    };
    const place = rowState(document.querySelector('.map-region[aria-pressed="true"]'));
    const gate = rowState(current);
    const name = document.querySelector('.map-detail > strong');
    const regions = document.querySelector('.map-regions');
    const faults: string[] = [];
    if (name && name.scrollWidth > name.clientWidth + 1)
      faults.push(`name cut: ${name.textContent}`);
    const close = document.querySelector('#close-map')?.getBoundingClientRect();
    if (!close) throw new Error('no close button');
    for (const button of panel.querySelectorAll('button')) {
      const b = button.getBoundingClientRect();
      // What the list has scrolled away is not on the screen.
      if (button.closest('.map-replay-list') && (b.bottom <= list.top || b.top >= list.bottom))
        continue;
      const clip = button.parentElement?.getBoundingClientRect() ?? pb;
      const left = Math.max(b.left, clip.left);
      const right = Math.min(b.right, clip.right);
      if (
        Math.min(right, close.right) - Math.max(left, close.left) > 1 &&
        Math.min(b.bottom, close.bottom) - Math.max(b.top, close.top) > 1
      )
        faults.push(`the close button lies on: ${button.textContent?.trim()}`);
    }
    return {
      faults,
      nameInPanel: !!name && inside(name.getBoundingClientRect()),
      regionsInPanel: !!regions && inside(regions.getBoundingClientRect()),
      chosenPlaceInRow: !!place?.inRow,
      placeRowSaysMore: !!place?.saysMore,
      chosenSwitchInRow: gate ? gate.inRow : null,
      switchRowSaysMore: gate ? gate.saysMore : null,
      visRows: vis.length,
      blockInPanel: !!block && inside(block.getBoundingClientRect()),
      cutOff: [panel, panel.querySelector('.map-detail')].some(
        (box) => !box || box.scrollHeight > box.clientHeight + 1,
      ),
      enterInPanel: enter ? inside(enter.getBoundingClientRect()) : null,
      currentSwitchInPanel: current ? inside(current.getBoundingClientRect()) : null,
      smallestRow: Math.min(...rows.map((r) => r.getBoundingClientRect().height)),
      smallestHint: hints.length
        ? Math.min(...hints.map((h) => Number.parseFloat(getComputedStyle(h).fontSize)))
        : null,
    };
  });

for (const frame of FRAMES)
  test(`${frame.width}x${frame.height}: stage rows in sight, panel still`, async ({ page }) => {
    await page.setViewportSize(frame);
    await startPlaying(page);
    await openMap(page);
    for (const [name, region, gate] of [
      ['maths field', 'meadow', null],
      ['english island', 'island', null],
      ['look', 'look', null],
      ['look workbook after switching', 'look', 'look-wb'],
      ['look after switching back', 'look', 'look'],
    ] as const) {
      await choose(page, `[data-region="${region}"]`);
      if (gate) await choose(page, `[data-map-level="${gate}"]`);
      const seen = await sight(page);
      expect(seen.blockInPanel, `${name}: current block in panel`).toBe(true);
      expect(seen.visRows, `${name}: rows in sight`).toBeGreaterThanOrEqual(frame.rows);
      expect(seen.cutOff, `${name}: something is cut off`).toBe(false);
      if (seen.enterInPanel !== null)
        expect(seen.enterInPanel, `${name}: enter button in panel`).toBe(true);
      if (seen.currentSwitchInPanel !== null)
        expect(seen.currentSwitchInPanel, `${name}: current gate switch in panel`).toBe(true);
      expect(seen.nameInPanel, `${name}: place name in panel`).toBe(true);
      expect(seen.faults, name).toEqual([]);
      if (frame.wholeMap) expect(await placesUnderThePanel(page), name).toEqual([]);
      expect(seen.regionsInPanel, `${name}: places row in panel`).toBe(true);
      expect(seen.chosenPlaceInRow, `${name}: chosen place whole in its row`).toBe(true);
      expect(seen.placeRowSaysMore, `${name}: places row shows there is more`).toBe(true);
      if (seen.chosenSwitchInRow !== null) {
        expect(seen.chosenSwitchInRow, `${name}: chosen gate whole in its row`).toBe(true);
        expect(seen.switchRowSaysMore, `${name}: gate row shows there is more`).toBe(true);
      }
      expect(seen.smallestRow, `${name}: rows at least 44px`).toBeGreaterThanOrEqual(44);
      if (seen.smallestHint !== null)
        expect(seen.smallestHint, `${name}: locked hint at least 13px`).toBeGreaterThanOrEqual(13);
    }
    // A child deep into a level: the current block sits far down the list,
    // first a middle block, then the last one, in both languages.
    for (const [label, islandStars, lookStars] of [
      ['middle block', 20, 25],
      ['last block', 49, 52],
    ] as const) {
      await page.locator('#close-map').tap();
      await page.evaluate(
        ([island = 0, look = 0]) => {
          const stars = (done: number, total: number) =>
            Array.from({ length: total }, (_, i) => (i < done ? 2 : 0));
          void window.__game?.seedStageProgress('island', stars(island, 49));
          void window.__game?.seedStageProgress('look', stars(look, 52));
        },
        [islandStars, lookStars],
      );
      await openMap(page);
      for (const region of ['island', 'look'] as const) {
        await choose(page, `[data-region="${region}"]`);
        const seen = await sight(page);
        expect(seen.blockInPanel, `${region} ${label}: current block in panel`).toBe(true);
        expect(seen.visRows, `${region} ${label}: rows in sight`).toBeGreaterThanOrEqual(
          frame.rows,
        );
        expect(seen.cutOff, `${region} ${label}: something is cut off`).toBe(false);
        expect(seen.nameInPanel, `${region} ${label}: place name in panel`).toBe(true);
        expect(seen.faults, `${region} ${label}`).toEqual([]);
      }
    }
    await page.locator('#close-map').tap();
    await page.locator('#language').tap();
    // Switching language reloads to the welcome screen.
    await page.waitForFunction(() => '__game' in window, undefined, { timeout: 120_000 });
    await page.locator('.profile-card').first().tap();
    await page.locator('#play').tap();
    await expect(page.locator('body')).toHaveClass(/playing/);
    await openMap(page);
    await choose(page, '[data-region="look"]');
    await choose(page, '[data-map-level="look-wb"]');
    const english = await sight(page);
    expect(english.blockInPanel, 'english: current block in panel').toBe(true);
    expect(english.visRows, 'english: rows in sight').toBeGreaterThanOrEqual(frame.rows);
    expect(english.nameInPanel, 'english: place name in panel').toBe(true);
    expect(english.enterInPanel, 'english: enter button in panel').toBe(true);
    expect(english.cutOff, 'english: something is cut off').toBe(false);
    expect(english.chosenSwitchInRow, 'english: chosen gate whole in its row').toBe(true);
    expect(english.faults, 'english').toEqual([]);
  });

for (const frame of FRAMES)
  test(`${frame.width}x${frame.height}: at a gate, and at a place still shut`, async ({ page }) => {
    await page.setViewportSize(frame);
    await startPlaying(page);
    await page.evaluate(async () => {
      await window.__game?.seedProgress({ completedLevels: ['field'] });
      window.__game?.teleportToGate('forest');
    });
    await openMap(page);
    const atTheGate = await sight(page);
    await expect(page.locator('.map-region[aria-pressed="true"]')).toHaveAttribute(
      'data-region',
      'forest',
    );
    expect(atTheGate.chosenPlaceInRow, 'the place the child stands at, whole in its row').toBe(
      true,
    );
    expect(atTheGate.visRows, 'stages at the gate').toBeGreaterThanOrEqual(frame.rows);
    expect(atTheGate.cutOff, 'something is cut off').toBe(false);
    expect(atTheGate.faults).toEqual([]);
    if (frame.wholeMap) expect(await placesUnderThePanel(page)).toEqual([]);
    const row = await page.locator('.map-regions').boundingBox();
    await choose(page, '[data-region="valley"]');
    const shut = await sight(page);
    expect(shut.chosenPlaceInRow, 'the shut place, whole in its row').toBe(true);
    expect(shut.cutOff, 'how to open it is cut off').toBe(false);
    expect(shut.faults).toEqual([]);
    expect((await page.locator('.map-regions').boundingBox())?.y, 'the row stays put').toBe(row?.y);
    await expect(page.locator('.map-gate')).toBeVisible();
  });
