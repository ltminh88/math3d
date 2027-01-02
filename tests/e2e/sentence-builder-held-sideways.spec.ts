// The sentence builder on a phone held sideways: the board must stand whole in the level's
// panel, with its check button in sight, instead of scrolling under the edge of the frame.
// The questions with a picture are the tall ones, so the draws are pinned and each book
// must show at least one pictured question before anything is measured.
import { type Page, test } from '@playwright/test';
import type { EnglishBookId, EnglishScriptSlot } from '../../src/english/english-types';
import { enterLookLevel, pinDraws } from './english-run-in-level-panel';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the test sets its own window sizes');
});

const SLOT: EnglishScriptSlot = { skillId: 'en-lwb-sentence-builder', kind: 'sentence-builder' };
const ASKED = [
  ['look-ex', 10],
  ['look-ex', 30],
  ['look-ex', 31],
  ['look-ex', 32],
  ['look-ex', 56],
  ['look-wb', 6],
  ['look-wb', 12],
  ['look-wb', 18],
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

/** The question in the level's own panel, as the stage of the book asks it. */
async function askInTheLevel(
  page: Page,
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
    [SLOT, book, stage, seed] as const,
  );
  await expect(page.locator('#english-test-run .english-widget')).toBeVisible();
  return page.evaluate(() => {
    const picture = document.querySelector('#english-test-run .english-sb-picture');
    return picture !== null && !(picture as HTMLElement).hidden;
  });
}

interface Board {
  down: number;
  sideways: number;
  check: [number, number, number, number] | null;
  slotsTop: number;
  bankTop: number;
  smallestTile: [number, number];
  tileFont: number;
  cueFont: number | null;
  clipped: string[];
}

/** The board as it stands: scroll room, where check and the rows stand, touch and text floors. */
const board = (page: Page): Promise<Board> =>
  page.evaluate(() => {
    const item = document.querySelector('#english-test-run .english-run__item') as HTMLElement;
    const box = (el: Element) => el.getBoundingClientRect();
    const checkEl = document.querySelector('#english-test-run .english-check') as HTMLElement;
    const checkBox = box(checkEl);
    const tiles = [
      ...document.querySelectorAll('#english-test-run .english-bank .english-tile'),
    ].filter((tile) => box(tile).height > 0);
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
    return {
      down: item.scrollHeight - item.clientHeight,
      sideways: item.scrollWidth - item.clientWidth,
      check:
        checkBox.height > 0 ? [checkBox.left, checkBox.top, checkBox.width, checkBox.height] : null,
      slotsTop: box(document.querySelector('#english-test-run .english-sb-slots') as Element).top,
      bankTop: box(document.querySelector('#english-test-run .english-bank') as Element).top,
      smallestTile: [
        Math.min(...tiles.map((tile) => box(tile).width)),
        Math.min(...tiles.map((tile) => box(tile).height)),
      ],
      tileFont: Number.parseFloat(getComputedStyle(tiles[0] as Element).fontSize),
      cueFont: box(cue).height > 0 ? Number.parseFloat(getComputedStyle(cue).fontSize) : null,
      clipped,
    };
  });

function faultsOf(label: string, measured: Board): string[] {
  const faults: string[] = [];
  if (measured.down > 1) faults.push(`${label}: scrolls ${measured.down} px`);
  if (measured.sideways > 1) faults.push(`${label}: scrolls sideways ${measured.sideways} px`);
  if (!measured.check) faults.push(`${label}: no check button in sight`);
  if (measured.smallestTile[0] < 44 || measured.smallestTile[1] < 44)
    faults.push(
      `${label}: smallest card ${Math.round(measured.smallestTile[0])}x${Math.round(measured.smallestTile[1])} px`,
    );
  if (measured.tileFont < 16) faults.push(`${label}: card text ${measured.tileFont} px`);
  if (measured.cueFont !== null && measured.cueFont < 13)
    faults.push(`${label}: cue text ${measured.cueFont} px`);
  for (const clip of measured.clipped) faults.push(`${label}: clipped ${clip}`);
  return faults;
}

test('the sentence builder stands whole on a phone held sideways', async ({ page }, info) => {
  await pinDraws(page);
  await enterLookLevel(page, presser(info), 15);
  const faults: string[] = [];
  const pictured = new Map<string, number>();
  for (const [book, stage] of ASKED) {
    for (const seed of [1, 2]) {
      if (await askInTheLevel(page, book, stage, seed))
        pictured.set(book, (pictured.get(book) ?? 0) + 1);
      for (const size of WINDOWS) {
        await page.setViewportSize(size);
        // Turning the phone remeasures the slot row a beat after the resize.
        await expect
          .poll(async () => (await board(page)).down, { timeout: 3000 })
          .toBeLessThanOrEqual(1);
        const label = `${book} stage ${stage} seed ${seed} ${size.width}x${size.height}`;
        faults.push(...faultsOf(label, await board(page)));
      }
    }
  }
  for (const book of ['look-ex', 'look-wb'])
    if (!pictured.get(book)) faults.push(`${book}: no pictured question was measured`);
  expect(faults, faults.join('\n')).toEqual([]);
});
