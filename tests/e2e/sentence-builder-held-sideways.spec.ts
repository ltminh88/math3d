// The sentence builder and spelling on a phone held sideways: the board must stand whole
// in the level's panel, with its check button in sight, instead of scrolling under the
// edge of the frame — asking, after a wrong check, with two hints open, and solved, in
// Vietnamese and in English. The questions with a picture are the tall ones, so the draws
// are pinned and each book must show at least one pictured question before measuring.
import { type Locator, type Page, test } from '@playwright/test';
import type { EnglishBookId, EnglishScriptSlot } from '../../src/english/english-types';
import { enterLookLevel, pinDraws } from './english-run-in-level-panel';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { type Press, presser } from './two-profiles-stand-in';

test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the test sets its own window sizes');
});

const BUILDER: EnglishScriptSlot = {
  skillId: 'en-lwb-sentence-builder',
  kind: 'sentence-builder',
};
const SPELL: EnglishScriptSlot = { skillId: 'en-lwb-spell', kind: 'order-words' };
const BUILDER_ASKED = [
  ['look-ex', 10],
  ['look-ex', 30],
  ['look-ex', 31],
  ['look-ex', 32],
  ['look-ex', 56],
  ['look-wb', 6],
  ['look-wb', 12],
  ['look-wb', 18],
] as const;
const SPELL_ASKED = [
  ['look-wb', 2],
  ['look-wb', 5],
  ['look-wb', 6],
  ['look-wb', 8],
  ['look-wb', 9],
  ['look-wb', 10],
  ['look-ex', 10],
  ['look-ex', 30],
  ['look-ex', 56],
] as const;
const WINDOWS = [
  { width: 667, height: 375 },
  { width: 740, height: 360 },
  { width: 780, height: 360 },
  { width: 800, height: 360 },
  { width: 812, height: 375 },
  { width: 844, height: 390 },
  { width: 667, height: 325 },
  { width: 812, height: 325 },
  { width: 844, height: 340 },
  { width: 896, height: 414 },
  { width: 932, height: 430 },
  { width: 640, height: 320 },
  { width: 640, height: 430 },
  { width: 1000, height: 320 },
  { width: 1000, height: 430 },
] as const;
const STATE_WINDOWS = [
  { width: 667, height: 375 },
  { width: 740, height: 360 },
  { width: 667, height: 325 },
  { width: 812, height: 325 },
  { width: 844, height: 340 },
] as const;

/** The question in the level's own panel, as the stage of the book asks it. */
async function askInTheLevel(
  page: Page,
  slot: EnglishScriptSlot,
  book: EnglishBookId,
  stage: number,
  seed: number,
): Promise<boolean> {
  await page.evaluate(
    ([asked, askedBook, askedStage, askedSeed]) => {
      window.__game?.island.abort();
      window.__game?.island.startScript(askedBook, [asked], askedSeed, askedStage);
      const layer = document.querySelector('.level-layer');
      const el = document.getElementById('english-test-run');
      if (!layer || !el) throw new Error('level layer or test run missing');
      for (const panel of layer.querySelectorAll('.look-panel')) if (panel !== el) panel.remove();
      el.className = 'look-panel glass english-panel--asking';
      el.style.cssText = 'z-index: 10000';
      layer.appendChild(el);
    },
    [slot, book, stage, seed] as const,
  );
  await expect(page.locator('#english-test-run .english-widget')).toBeVisible();
  return page.evaluate(() => {
    const picture = document.querySelector(
      '#english-test-run .english-sb-picture, #english-test-run .english-spell__picture',
    );
    return picture !== null && !(picture as HTMLElement).hidden;
  });
}

interface Board {
  down: number;
  sideways: number;
  check: [number, number, number, number] | null;
  slotsTop: number;
  bankTop: number;
  smallestTile: [number, number] | null;
  tileFont: number | null;
  cueFont: number | null;
  clipped: string[];
}

/** The board as it stands: scroll room, where check and the rows stand, touch and text floors. */
const board = (page: Page): Promise<Board> =>
  page.evaluate(() => {
    const item = document.querySelector('#english-test-run .english-run__item') as HTMLElement;
    const box = (el: Element) => el.getBoundingClientRect();
    const checkBox = box(document.querySelector('#english-test-run .english-check') as Element);
    const tiles = [
      ...document.querySelectorAll('#english-test-run .english-bank .english-tile'),
    ].filter((tile) => box(tile).height > 0);
    const allTiles = [...document.querySelectorAll('#english-test-run .english-tile')].filter(
      (tile) => box(tile).height > 0,
    );
    const cue = document.querySelector('#english-test-run .english-cue') as HTMLElement;
    const clipped: string[] = [];
    for (const el of document.querySelectorAll(
      '#english-test-run .english-tile, #english-test-run .english-check',
    )) {
      const b = box(el);
      if (b.height === 0) continue;
      if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
        clipped.push(
          `${el.textContent} ${el.scrollWidth}x${el.scrollHeight} in ${el.clientWidth}x${el.clientHeight}`,
        );
      if (b.bottom > window.innerHeight + 1 || b.right > window.innerWidth + 1)
        clipped.push(`${el.textContent} outside the window`);
    }
    // A long word standing in its slot must lie on one line, inside its card.
    for (const tile of document.querySelectorAll('#english-test-run .english-slot .english-tile')) {
      const range = document.createRange();
      range.selectNodeContents(tile);
      const rects = [...range.getClientRects()].filter((r) => r.width > 0);
      const tops = new Set(rects.map((r) => Math.round(r.top)));
      if (tops.size > 1) clipped.push(`${tile.textContent} broken over ${tops.size} lines`);
      const b = box(tile);
      for (const r of rects)
        if (
          r.left < b.left - 1 ||
          r.right > b.right + 1 ||
          r.top < b.top - 1 ||
          r.bottom > b.bottom + 1
        )
          clipped.push(`${tile.textContent} text outside its card`);
    }
    const picture = document.querySelector(
      '#english-test-run .english-sb-picture, #english-test-run .english-spell__picture',
    );
    const status = document.querySelector('#english-test-run .english-sb-status');
    if (
      picture &&
      status &&
      box(status).height > 0 &&
      getComputedStyle(status).visibility !== 'hidden'
    ) {
      const a = box(picture);
      const b = box(status);
      const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (overlapX > 1 && overlapY > 1) clipped.push('picture lies over the status line');
    }
    return {
      down: item.scrollHeight - item.clientHeight,
      sideways: item.scrollWidth - item.clientWidth,
      check:
        checkBox.height > 0 ? [checkBox.left, checkBox.top, checkBox.width, checkBox.height] : null,
      slotsTop: box(document.querySelector('#english-test-run .english-slots') as Element).top,
      bankTop: box(document.querySelector('#english-test-run .english-bank') as Element).top,
      smallestTile: tiles.length
        ? [
            Math.min(...tiles.map((tile) => box(tile).width)),
            Math.min(...tiles.map((tile) => box(tile).height)),
          ]
        : null,
      tileFont: allTiles.length
        ? Math.min(...allTiles.map((tile) => Number.parseFloat(getComputedStyle(tile).fontSize)))
        : null,
      cueFont: box(cue).height > 0 ? Number.parseFloat(getComputedStyle(cue).fontSize) : null,
      clipped,
    };
  });

function faultsOf(label: string, measured: Board, checkInSight = true, minTileFont = 17): string[] {
  const faults: string[] = [];
  if (measured.down > 1) faults.push(`${label}: scrolls ${measured.down} px`);
  if (measured.sideways > 1) faults.push(`${label}: scrolls sideways ${measured.sideways} px`);
  if (checkInSight && !measured.check) faults.push(`${label}: no check button in sight`);
  if (measured.smallestTile && (measured.smallestTile[0] < 44 || measured.smallestTile[1] < 44))
    faults.push(
      `${label}: smallest card ${Math.round(measured.smallestTile[0])}x${Math.round(measured.smallestTile[1])} px`,
    );
  if (measured.tileFont !== null && measured.tileFont < minTileFont)
    faults.push(`${label}: card text ${measured.tileFont} px`);
  if (measured.cueFont !== null && measured.cueFont < 13)
    faults.push(`${label}: cue text ${measured.cueFont} px`);
  for (const clip of measured.clipped) faults.push(`${label}: clipped ${clip}`);
  return faults;
}

/** Turning the phone remeasures the slot row a beat after the resize. */
async function settle(page: Page, label: string): Promise<Board> {
  let last = await board(page);
  await expect
    .poll(
      async () => {
        last = await board(page);
        return last.down;
      },
      { timeout: 8000, message: label },
    )
    .toBeLessThanOrEqual(1)
    .catch(async () => {
      last = await board(page);
      if (last.down > 1) throw new Error(`${label}: scrolls ${last.down} px`);
    });
  return board(page);
}

async function sweep(
  page: Page,
  slot: EnglishScriptSlot,
  asked: readonly (readonly [EnglishBookId, number])[],
  windows: readonly { width: number; height: number }[],
): Promise<string[]> {
  const faults: string[] = [];
  const pictured = new Map<string, number>();
  for (const [book, stage] of asked) {
    for (const seed of [1, 2]) {
      if (await askInTheLevel(page, slot, book, stage, seed))
        pictured.set(book, (pictured.get(book) ?? 0) + 1);
      for (const size of windows) {
        await page.setViewportSize(size);
        const label = `${slot.kind} ${book} stage ${stage} seed ${seed} ${size.width}x${size.height}`;
        faults.push(
          ...faultsOf(
            label,
            await settle(page, label),
            true,
            slot.kind === 'order-words' ? 26 : 17,
          ),
        );
      }
    }
  }
  for (const book of new Set(asked.map(([book]) => book)))
    if (!pictured.get(book)) faults.push(`${slot.kind} ${book}: no pictured question was measured`);
  return faults;
}

/** A layout test, not a tap test: press through the button's own handler. */
const pressFast = async (target: Locator): Promise<void> => {
  await target.evaluate((el) => (el as HTMLElement).click());
};

/** Puts the bank cards up in the order they lie: shuffled, so never the answer. */
async function buildWrong(page: Page, press: Press): Promise<void> {
  const slots = await page.locator('#english-test-run .english-slot').count();
  for (let i = 0; i < slots; i++)
    await press(page.locator('#english-test-run .english-bank .english-tile').first());
}

async function clearSlots(page: Page, press: Press): Promise<void> {
  const placed = page.locator('#english-test-run .english-slot .english-tile');
  for (let i = (await placed.count()) - 1; i >= 0; i--) await press(placed.nth(i));
}

/** Hints place one card at a time where it belongs, until the board is built right. */
async function buildRight(page: Page, press: Press): Promise<void> {
  for (let i = 0; i < 10; i++) {
    const full = await page.evaluate(() => {
      const check = document.querySelector('#english-test-run .english-check') as HTMLButtonElement;
      return !check.disabled;
    });
    if (full) return;
    await press(page.locator('#english-test-run .english-hint'));
  }
}

/** Asking, wrong, two hints, solved at one window; nothing may jump as remarks open. */
async function states(
  page: Page,
  press: Press,
  slot: EnglishScriptSlot,
  book: EnglishBookId,
  stage: number,
  seed: number,
  size: { width: number; height: number },
): Promise<string[]> {
  const label = `${slot.kind} ${book} stage ${stage} ${size.width}x${size.height}`;
  const faults: string[] = [];
  await askInTheLevel(page, slot, book, stage, seed);
  await page.setViewportSize(size);
  const asking = await settle(page, `${label} asking`);
  const minFont = slot.kind === 'order-words' ? 26 : 17;
  faults.push(...faultsOf(`${label} asking`, asking, true, minFont));
  await buildWrong(page, pressFast);
  await pressFast(page.locator('#english-test-run .english-check'));
  const wrong = await settle(page, `${label} after-wrong`);
  faults.push(...faultsOf(`${label} after-wrong`, wrong, true, minFont));
  const standing = [asking, wrong];
  for (const rung of [1, 2]) {
    await press(page.locator('#english-test-run .english-hint'));
    const hinted = await settle(page, `${label} hint ${rung}`);
    faults.push(...faultsOf(`${label} hint ${rung}`, hinted, true, minFont));
    standing.push(hinted);
  }
  for (const [i, measured] of standing.entries()) {
    if (!measured.check || !asking.check) continue;
    const moved = Math.max(
      Math.abs(measured.check[0] - asking.check[0]),
      Math.abs(measured.check[1] - asking.check[1]),
      Math.abs(measured.slotsTop - asking.slotsTop),
      Math.abs(measured.bankTop - asking.bankTop),
    );
    const tolerance = size.width >= 740 ? 2 : 3;
    if (moved > tolerance) faults.push(`${label} state ${i}: board jumped ${Math.round(moved)} px`);
  }
  await clearSlots(page, pressFast);
  await buildRight(page, pressFast);
  await pressFast(page.locator('#english-test-run .english-check'));
  const solved = await settle(page, `${label} solved`);
  faults.push(...faultsOf(`${label} solved`, solved, false, minFont));
  return faults;
}

test.describe('Vietnamese', () => {
  test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });

  test('the sentence builder stands whole on a phone held sideways', async ({ page }, info) => {
    await pinDraws(page);
    await enterLookLevel(page, presser(info), 15);
    const faults = await sweep(page, BUILDER, BUILDER_ASKED, WINDOWS);
    expect(faults, faults.join('\n')).toEqual([]);
  });

  test('spelling stands whole on a phone held sideways', async ({ page }, info) => {
    await pinDraws(page);
    await enterLookLevel(page, presser(info), 15);
    const faults = await sweep(page, SPELL, SPELL_ASKED, WINDOWS);
    expect(faults, faults.join('\n')).toEqual([]);
  });

  test('both boards stand still through wrong, hints and solved', async ({ page }, info) => {
    const press = presser(info);
    await pinDraws(page);
    await enterLookLevel(page, press, 15);
    const faults: string[] = [];
    for (const size of STATE_WINDOWS) {
      faults.push(...(await states(page, pressFast, BUILDER, 'look-ex', 30, 1, size)));
      faults.push(...(await states(page, pressFast, SPELL, 'look-wb', 2, 2, size)));
    }
    expect(faults, faults.join('\n')).toEqual([]);
  });

  test('long words lie on one line in their slots', async ({ page }, info) => {
    const press = presser(info);
    await pinDraws(page);
    await enterLookLevel(page, press, 15);
    const faults: string[] = [];
    // The pinned draws depend on how many questions came before, so scan seeds
    // until the bank holds a long word instead of naming one question.
    const askLong = async (book: EnglishBookId, stage: number): Promise<string> => {
      for (let seed = 1; seed <= 32; seed++) {
        await askInTheLevel(page, BUILDER, book, stage, seed);
        const bank = await page
          .locator('#english-test-run .english-bank .english-tile')
          .allTextContents();
        const long = bank.find((word) => word.length >= 8);
        if (long) return long;
      }
      throw new Error(`no long word at ${book} stage ${stage}`);
    };
    const long = [
      [{ width: 740, height: 360 }, 'look-ex', 32],
      [{ width: 667, height: 375 }, 'look-ex', 32],
      [{ width: 667, height: 375 }, 'look-wb', 12],
      [{ width: 667, height: 325 }, 'look-ex', 32],
    ] as const;
    for (const [size, book, stage] of long) {
      const word = await askLong(book, stage);
      const label = `long ${word} ${book} stage ${stage} ${size.width}x${size.height}`;
      await page.setViewportSize(size);
      faults.push(...faultsOf(`${label} asking`, await settle(page, label)));
      await buildWrong(page, pressFast);
      faults.push(...faultsOf(`${label} built-wrong`, await settle(page, label)));
      await pressFast(page.locator('#english-test-run .english-check'));
      faults.push(...faultsOf(`${label} after-wrong`, await settle(page, label)));
      await clearSlots(page, pressFast);
      await buildRight(page, pressFast);
      faults.push(...faultsOf(`${label} built-right`, await settle(page, label)));
      await pressFast(page.locator('#english-test-run .english-check'));
      faults.push(...faultsOf(`${label} solved`, await settle(page, label), false));
    }
    expect(faults, faults.join('\n')).toEqual([]);
  });

  test('both boards stand whole with wider letters', async ({ page }, info) => {
    await pinDraws(page);
    await enterLookLevel(page, presser(info), 15);
    await page.addStyleTag({ content: '#english-test-run * { letter-spacing: 0.012em; }' });
    const faults: string[] = [];
    faults.push(
      ...(await sweep(
        page,
        BUILDER,
        [
          ['look-ex', 30],
          ['look-wb', 6],
        ],
        STATE_WINDOWS,
      )),
    );
    faults.push(
      ...(await sweep(
        page,
        SPELL,
        [
          ['look-wb', 2],
          ['look-ex', 30],
        ],
        STATE_WINDOWS,
      )),
    );
    expect(faults, faults.join('\n')).toEqual([]);
  });
});

test.describe('English', () => {
  test.use({ locale: 'en-US', contextOptions: { reducedMotion: 'reduce' } });

  test('both boards stand whole and still in English', async ({ page }, info) => {
    const press = presser(info);
    await pinDraws(page);
    await enterLookLevel(page, press, 15);
    const faults: string[] = [];
    for (const size of [
      { width: 667, height: 375 },
      { width: 667, height: 325 },
    ]) {
      faults.push(...(await states(page, pressFast, BUILDER, 'look-ex', 30, 1, size)));
      faults.push(...(await states(page, pressFast, SPELL, 'look-wb', 2, 2, size)));
    }
    expect(faults, faults.join('\n')).toEqual([]);
  });
});
