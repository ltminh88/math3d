// Every CEC question kind, by name, must fit the asking panel without
// scrolling inside it — on the phone in portrait and on the tablet in
// portrait, while asking and after the right answer (the gloss lines and
// the praise sentence are showing then, which is the tall state). A
// desktop test covers the initial-sound board alone on
// desktop-chromium 1280×720, whose run is only 626 px tall, and a
// short-frame test at the bottom of this file measures that board by
// box on phone landscape, short portrait browser viewports and a
// tablet landscape browser viewport.
//
// The older no-scroll spec stops a stage as soon as its target kind has
// been seen, so a kind that only turns up later in the run was never
// measured: the six-picture initial-sound board scrolled on a real phone
// while that spec stayed green. Playing whole stages through the map
// cannot fix that by itself either, because what a stage deals there
// depends on the stats and the session number the previous run committed,
// so a kind can quietly drop out of the coverage. This spec therefore
// starts fixed-seed runs through the test seam, in a frame carrying the
// island panel's own asking classes (the real level is entered and left
// unanswered first, so its stylesheet is loaded and nothing is committed;
// each seeded run is likewise left uncommitted, so the stats and the
// session number stay fresh and every run deals the same rounds on every
// machine). The three runs between them hold all eight CEC kinds plus both
// shapes of the initial-sound board: emoji pictures only, and a board with
// two drawn image pictures, which are far taller than an emoji when
// nothing sizes them. The kinds and both shapes are asserted below, so a
// plan or content change that drops one goes red instead of quietly
// shrinking what is measured.
import { type Page, test } from '@playwright/test';
import {
  answerRight,
  islandAnswer,
  islandTotal,
  nextRound,
  startPlaying,
} from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 3 });

const CEC_KINDS = [
  'letter-pick',
  'listen-pick-picture',
  'match-pairs',
  'order-words',
  'fill-pattern',
  'trace-letter',
  'listen-choose-sentence',
  'same-initial-sound',
] as const;

/**
 * The seeded runs and what each one is played for. A run stops as soon as
 * its kinds (and, for the initial-sound stage, both board shapes) have
 * been measured asking and answered, so no round is played for nothing.
 */
const RUNS = [
  {
    stage: 1,
    seed: 3,
    kinds: ['fill-pattern', 'listen-pick-picture', 'letter-pick', 'order-words'],
    boards: false,
  },
  { stage: 7, seed: 3, kinds: ['match-pairs'], boards: false },
  {
    stage: 10,
    seed: 38,
    kinds: ['same-initial-sound', 'listen-choose-sentence', 'trace-letter'],
    boards: true,
  },
] as const;

interface Measured {
  scroll: number;
  client: number;
  /** Initial-sound board shape: drawn image pictures, or emoji only. */
  board: 'image' | 'emoji' | null;
  images: number;
  choices: { width: number; height: number }[];
  /** Check button centre vs its widget body centre, when the kind has one. */
  checkCentre: { button: number; body: number } | null;
}

async function measureRun(page: Page): Promise<Measured> {
  return page.evaluate(async () => {
    await document.fonts.ready;
    const run = document.querySelector('.english-run');
    if (!run) throw new Error('english run missing');
    const grid = run.querySelector('.english-initial-sound-grid');
    const images = grid?.querySelectorAll('img').length ?? 0;
    return {
      scroll: run.scrollHeight,
      client: run.clientHeight,
      board: grid ? (images > 0 ? ('image' as const) : ('emoji' as const)) : null,
      images,
      choices: [...(grid?.querySelectorAll('button') ?? [])].map((button) => {
        const box = button.getBoundingClientRect();
        return { width: box.width, height: box.height };
      }),
      checkCentre: (() => {
        const button = run.querySelector('.english-check');
        const body = button?.closest('.english-widget__body');
        if (!button || !body) return null;
        const b = button.getBoundingClientRect();
        const w = body.getBoundingClientRect();
        return { button: b.left + b.width / 2, body: w.left + w.width / 2 };
      })(),
    };
  });
}

test('CEC seeded runs: all eight kinds fit without inner scrolling', async ({ page }, testInfo) => {
  test.skip(
    testInfo.project.name !== 'mobile-pixel' && testInfo.project.name !== 'tablet-portrait',
    'phone and tablet portrait only',
  );
  const phone = testInfo.project.name === 'mobile-pixel';
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await startPlaying(page);
  // The island level's stylesheet loads with the level; entering through
  // the test hook seeds nothing and no round of the real run is answered,
  // so the seeded runs below still start with a fresh session. The level
  // stays open: its layer is the frame the panel really sits in, and the
  // world behind it stays suspended instead of redrawing under every tap.
  expect(await page.evaluate(() => window.__game?.enterLevel('island'))).toBe('entered');
  await expect(page.locator('.island-panel')).toBeVisible();

  const failures: string[] = [];
  const seen = { asking: new Set<string>(), answered: new Set<string>() };
  const boards = { asking: new Set<string>(), answered: new Set<string>() };
  const heights: string[] = [];
  let measuredStates = 0;

  const check = async (label: string, kind: string, state: 'asking' | 'answered') => {
    const measured = await measureRun(page);
    measuredStates += 1;
    seen[state].add(kind);
    if (measured.board) boards[state].add(measured.board);
    const board = measured.board
      ? ` (${measured.board} board, ${measured.images} drawn pictures)`
      : '';
    heights.push(`${label} ${kind}${board} ${state}: ${measured.scroll}/${measured.client}`);
    if (measured.scroll > measured.client) {
      failures.push(
        `${label} ${kind}${board} ${state}: scrollHeight ${measured.scroll} > ` +
          `clientHeight ${measured.client} (+${measured.scroll - measured.client} px)`,
      );
    }
    if (kind === 'same-initial-sound' || kind === 'order-words') {
      expect(
        measured.checkCentre,
        `${label} ${kind} ${state}: check button present`,
      ).not.toBeNull();
    }
    if (measured.checkCentre) {
      const off = Math.abs(measured.checkCentre.button - measured.checkCentre.body);
      if (off > 2) {
        failures.push(
          `${label} ${kind} ${state}: check button centre is ${Math.round(off)} px ` +
            'off the widget body centre',
        );
      }
    }
    if (kind === 'same-initial-sound') {
      expect(measured.choices.length, `${label} ${state}: pictures on the board`).toBe(6);
      // The picture cells are the widget's own tap targets: on the phone
      // they keep the 64 px floor the choice grid sets outside the panel.
      if (phone) {
        const smallest = measured.choices.reduce((a, b) =>
          Math.min(a.width, a.height) <= Math.min(b.width, b.height) ? a : b,
        );
        if (smallest.width < 64 || smallest.height < 64) {
          failures.push(
            `${label} ${kind} ${state}: smallest picture cell ` +
              `${Math.round(smallest.width)}x${Math.round(smallest.height)} px is under 64 px`,
          );
        }
      }
    }
    return measured;
  };

  for (const run of RUNS) {
    await page.evaluate(([stage, seed]) => window.__game?.island.start(stage, seed), [
      run.stage,
      run.seed,
    ] as const);
    // The seam mounts a full-screen container; put it in the level layer
    // in place of the real panel, with the panel's own asking classes, so
    // the run is measured in the frame a child sees.
    await page.evaluate(() => {
      const layer = document.querySelector('.level-layer');
      const el = document.getElementById('english-test-run');
      if (!layer || !el) throw new Error('level layer or test run missing');
      for (const panel of layer.querySelectorAll('.island-panel')) {
        if (panel !== el) panel.remove();
      }
      el.className = 'island-panel glass english-panel--asking';
      el.style.cssText = 'z-index: 10000';
      layer.appendChild(el);
    });
    await expect(page.locator('.english-run')).toBeVisible();
    await expect.poll(() => islandAnswer(page)).not.toBeNull();
    const total = await islandTotal(page);
    expect(total, `stage ${run.stage} rounds`).toBeGreaterThan(1);
    const runBoards = new Set<string>();
    let done = false;
    for (let round = 1; round <= total && !done; round += 1) {
      const kind = (await islandAnswer(page))?.kind ?? '';
      expect(kind, `stage ${run.stage} round ${round} kind`).not.toBe('');
      await expect(page.locator('.english-widget')).toHaveAttribute('data-kind', kind);
      const label = `stage ${run.stage} seed ${run.seed} round ${round}`;
      await check(label, kind, 'asking');
      await answerRight(page, true);
      const answered = await check(label, kind, 'answered');
      if (answered.board) runBoards.add(answered.board);
      done =
        run.kinds.every((k) => seen.asking.has(k) && seen.answered.has(k)) &&
        (!run.boards || (runBoards.has('emoji') && runBoards.has('image')));
      if (!done && round < total) await nextRound(page, true, round + 1);
    }
    expect(done, `stage ${run.stage} seed ${run.seed} dealt ${run.kinds.join(', ')}`).toBe(true);
  }

  console.log(`CEC no-scroll heights (${measuredStates} states):\n${heights.join('\n')}`);
  expect(measuredStates, 'states measured').toBeGreaterThan(1);
  for (const kind of CEC_KINDS) {
    expect(seen.asking.has(kind), `${kind} measured asking`).toBe(true);
    expect(seen.answered.has(kind), `${kind} measured answered`).toBe(true);
  }
  for (const board of ['emoji', 'image']) {
    expect(boards.asking.has(board), `initial-sound ${board} board measured asking`).toBe(true);
    expect(boards.answered.has(board), `initial-sound ${board} board measured answered`).toBe(true);
  }
  expect(failures, 'rounds that scroll inside the panel or shrink a picture cell').toEqual([]);
  expect(errors).toEqual([]);
});

// The initial-sound board on desktop 1280×720: the run is
// only 626 px tall, and the 88 px board answered at 706 px, so short
// wide frames get the smaller board in initial-sound-grid.css. This test
// plays only the stage-10 seeded run and measures the board itself —
// both shapes, asking and answered — instead of re-running all eight
// kinds on desktop; the other kinds are covered by the phone/tablet
// test above, so they are not re-measured here.
test('initial-sound board fits on desktop-chromium 1280x720', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'desktop only');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await startPlaying(page);
  expect(await page.evaluate(() => window.__game?.enterLevel('island'))).toBe('entered');
  await expect(page.locator('.island-panel')).toBeVisible();

  await page.evaluate(() => window.__game?.island.start(10, 38));
  await page.evaluate(() => {
    const layer = document.querySelector('.level-layer');
    const el = document.getElementById('english-test-run');
    if (!layer || !el) throw new Error('level layer or test run missing');
    for (const panel of layer.querySelectorAll('.island-panel')) {
      if (panel !== el) panel.remove();
    }
    el.className = 'island-panel glass english-panel--asking';
    el.style.cssText = 'z-index: 10000';
    layer.appendChild(el);
  });
  await expect(page.locator('.english-run')).toBeVisible();
  await expect.poll(() => islandAnswer(page)).not.toBeNull();
  const total = await islandTotal(page);
  expect(total, 'stage 10 rounds').toBeGreaterThan(1);

  const failures: string[] = [];
  const boards = { asking: new Set<string>(), answered: new Set<string>() };
  const heights: string[] = [];
  let measuredStates = 0;
  const checkBoard = async (label: string, state: 'asking' | 'answered') => {
    const measured = await measureRun(page);
    measuredStates += 1;
    if (measured.board) boards[state].add(measured.board);
    const board = measured.board
      ? ` (${measured.board} board, ${measured.images} drawn pictures)`
      : '';
    heights.push(`${label}${board} ${state}: ${measured.scroll}/${measured.client}`);
    if (measured.scroll > measured.client) {
      failures.push(
        `${label}${board} ${state}: scrollHeight ${measured.scroll} > ` +
          `clientHeight ${measured.client} (+${measured.scroll - measured.client} px)`,
      );
    }
    expect(measured.choices.length, `${label} ${state}: pictures on the board`).toBe(6);
    // The short-frame board keeps the 64 px tap-target floor.
    const smallest = measured.choices.reduce((a, b) =>
      Math.min(a.width, a.height) <= Math.min(b.width, b.height) ? a : b,
    );
    if (smallest.width < 64 || smallest.height < 64) {
      failures.push(
        `${label} ${state}: smallest picture cell ` +
          `${Math.round(smallest.width)}x${Math.round(smallest.height)} px is under 64 px`,
      );
    }
  };

  let done = false;
  for (let round = 1; round <= total && !done; round += 1) {
    const kind = (await islandAnswer(page))?.kind ?? '';
    expect(kind, `stage 10 round ${round} kind`).not.toBe('');
    await expect(page.locator('.english-widget')).toHaveAttribute('data-kind', kind);
    const label = `stage 10 seed 38 round ${round}`;
    if (kind === 'same-initial-sound') {
      await checkBoard(label, 'asking');
      await answerRight(page, false);
      await checkBoard(label, 'answered');
    } else {
      await answerRight(page, false);
    }
    done =
      boards.asking.has('emoji') &&
      boards.asking.has('image') &&
      boards.answered.has('emoji') &&
      boards.answered.has('image');
    if (!done && round < total) await nextRound(page, false, round + 1);
  }
  expect(done, 'stage 10 seed 38 dealt both initial-sound boards').toBe(true);

  console.log(`desktop initial-sound heights (${measuredStates} states):\n${heights.join('\n')}`);
  expect(measuredStates, 'states measured').toBeGreaterThan(1);
  for (const board of ['emoji', 'image']) {
    expect(boards.asking.has(board), `initial-sound ${board} board measured asking`).toBe(true);
    expect(boards.answered.has(board), `initial-sound ${board} board measured answered`).toBe(true);
  }
  expect(failures, 'board states that scroll inside the panel or shrink a picture cell').toEqual(
    [],
  );
  expect(errors).toEqual([]);
});

// Short frames the portrait/desktop tests above cannot see: phone
// landscape (the installed app's orientation), short portrait browser
// viewports, and a tablet landscape browser viewport whose height drops
// under the tall-frame board. Scroll heights alone miss the landscape
// failure — the item area scrolls inside itself while the run reports
// no overflow — so every visible part of the board is measured by box
// against the run's visible box. The seeded run is played once in
// portrait; at each initial-sound round the viewport is resized through
// every short frame for the asking and answered measurements, so the
// other kinds are not replayed per frame.
// 568x320 is measured for cell and picture size and horizontal fit
// only: the docked panel there is about 232 px wide and the item area
// about 186 px tall, so two 64 px picture rows plus cue, listen,
// letter, check and gloss cannot fit without the item area scrolling
// inside itself. Every other frame must fit whole.
const SHORT_FRAMES = [
  { width: 844, height: 390, scrolls: false },
  { width: 915, height: 412, scrolls: false },
  { width: 740, height: 360, scrolls: false },
  { width: 667, height: 375, scrolls: false },
  { width: 700, height: 375, scrolls: false },
  { width: 667, height: 331, scrolls: false },
  { width: 640, height: 360, scrolls: false },
  { width: 568, height: 320, scrolls: true },
  { width: 390, height: 664, scrolls: false },
  { width: 360, height: 700, scrolls: false },
  { width: 360, height: 740, scrolls: false },
  { width: 360, height: 780, scrolls: false },
  { width: 360, height: 816, scrolls: false },
  { width: 360, height: 838, scrolls: false },
  { width: 360, height: 840, scrolls: false },
  { width: 667, height: 344, scrolls: false },
  { width: 667, height: 345, scrolls: false },
  { width: 1194, height: 760, scrolls: false },
] as const;

interface BoardBoxes {
  board: 'image' | 'emoji' | null;
  images: number;
  runScroll: number;
  runClient: number;
  runScrollW: number;
  runClientW: number;
  itemScroll: number;
  itemClient: number;
  itemScrollW: number;
  itemClientW: number;
  runBox: { left: number; top: number; right: number; bottom: number };
  viewport: { width: number; height: number };
  choices: { width: number; height: number }[];
  emojiPx: number[];
  imagePx: { width: number; height: number }[];
  outside: string[];
  outsideX: string[];
  found: Record<string, boolean>;
  glossLines: number;
  overlaps: string[];
}

async function measureBoardBoxes(page: Page): Promise<BoardBoxes> {
  return page.evaluate(async () => {
    await document.fonts.ready;
    const run = document.querySelector('.english-run');
    if (!run) throw new Error('english run missing');
    const item = run.querySelector('.english-run__item');
    const grid = run.querySelector('.english-initial-sound-grid');
    const images = grid?.querySelectorAll('img').length ?? 0;
    const frame = run.getBoundingClientRect();
    const outside: string[] = [];
    const outsideX: string[] = [];
    const parts = run.querySelectorAll(
      '.english-run__header, .english-cue, .english-sound-letter, .english-listen, ' +
        '.english-initial-sound-grid button, .english-check, .english-gloss__line, ' +
        '.english-feedback, .english-run__footer button',
    );
    for (const part of parts) {
      const box = part.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) continue;
      const name = `${part.tagName.toLowerCase()}.${[...part.classList].join('.')}`;
      const where =
        `${name} ${Math.round(box.left)},${Math.round(box.top)}-` +
        `${Math.round(box.right)},${Math.round(box.bottom)} outside run ` +
        `${Math.round(frame.left)},${Math.round(frame.top)}-` +
        `${Math.round(frame.right)},${Math.round(frame.bottom)}`;
      if (
        box.top < frame.top - 1 ||
        box.bottom > frame.bottom + 1 ||
        box.left < frame.left - 1 ||
        box.right > frame.right + 1
      ) {
        outside.push(where);
      }
      if (box.left < frame.left - 1 || box.right > frame.right + 1) {
        outsideX.push(where);
      }
    }
    const boxOf = (selector: string) => {
      const el = run.querySelector(selector);
      if (!el) return null;
      const b = el.getBoundingClientRect();
      return b.width > 0 && b.height > 0 ? b : null;
    };
    const gridBox = boxOf('.english-initial-sound-grid');
    const overlaps: string[] = [];
    for (const selector of ['.english-listen', '.english-sound-letter', '.english-check']) {
      const b = boxOf(selector);
      if (!b || !gridBox) continue;
      if (
        b.left < gridBox.right - 1 &&
        b.right > gridBox.left + 1 &&
        b.top < gridBox.bottom - 1 &&
        b.bottom > gridBox.top + 1
      ) {
        overlaps.push(`${selector} overlaps the picture grid`);
      }
    }
    const next = run.querySelector('.english-next');
    const feedback = run.querySelector('.english-feedback');
    return {
      board: grid ? (images > 0 ? ('image' as const) : ('emoji' as const)) : null,
      images,
      runScroll: run.scrollHeight,
      runClient: run.clientHeight,
      runScrollW: run.scrollWidth,
      runClientW: run.clientWidth,
      itemScroll: item?.scrollHeight ?? 0,
      itemClient: item?.clientHeight ?? 0,
      itemScrollW: item?.scrollWidth ?? 0,
      itemClientW: item?.clientWidth ?? 0,
      runBox: {
        left: frame.left,
        top: frame.top,
        right: frame.right,
        bottom: frame.bottom,
      },
      viewport: { width: window.innerWidth, height: window.innerHeight },
      choices: [...(grid?.querySelectorAll('button') ?? [])].map((button) => {
        const box = button.getBoundingClientRect();
        return { width: box.width, height: box.height };
      }),
      emojiPx: [...(grid?.querySelectorAll('.english-picture-emoji') ?? [])].map((el) =>
        Number.parseFloat(getComputedStyle(el).fontSize),
      ),
      imagePx: [...(grid?.querySelectorAll('img') ?? [])].map((img) => {
        const box = img.getBoundingClientRect();
        return { width: box.width, height: box.height };
      }),
      outside,
      outsideX,
      found: {
        cue: boxOf('.english-cue') !== null,
        listen: boxOf('.english-listen') !== null,
        letter: boxOf('.english-sound-letter') !== null,
        check: boxOf('.english-check') !== null,
        feedback: (feedback?.textContent ?? '').trim() !== '',
        next: next !== null && !(next as HTMLElement).hidden && boxOf('.english-next') !== null,
      },
      glossLines: run.querySelectorAll('.english-gloss__line').length,
      overlaps,
    };
  });
}

test('initial-sound board fits short frames by box', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-pixel', 'short frames measured on mobile-pixel');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await startPlaying(page);
  expect(await page.evaluate(() => window.__game?.enterLevel('island'))).toBe('entered');
  await expect(page.locator('.island-panel')).toBeVisible();
  await page.evaluate(() => window.__game?.island.start(10, 38));
  await page.evaluate(() => {
    const layer = document.querySelector('.level-layer');
    const el = document.getElementById('english-test-run');
    if (!layer || !el) throw new Error('level layer or test run missing');
    for (const panel of layer.querySelectorAll('.island-panel')) {
      if (panel !== el) panel.remove();
    }
    el.className = 'island-panel glass english-panel--asking';
    el.style.cssText = 'z-index: 10000';
    layer.appendChild(el);
  });
  await expect(page.locator('.english-run')).toBeVisible();
  await expect.poll(() => islandAnswer(page)).not.toBeNull();
  const total = await islandTotal(page);
  const home = page.viewportSize() ?? { width: 412, height: 839 };

  const failures: string[] = [];
  const lines: string[] = [];
  const boards = { asking: new Set<string>(), answered: new Set<string>() };
  const checkFrames = async (label: string, state: 'asking' | 'answered') => {
    for (const frame of SHORT_FRAMES) {
      await page.setViewportSize(frame);
      const m = await measureBoardBoxes(page);
      if (m.board) boards[state].add(m.board);
      const where = `${frame.width}x${frame.height} ${label} ${m.board} board ${state}`;
      // The seeded boards show the letter; a hear-only board dealt by a
      // seed change has no letter element and goes red here, so the
      // coverage note is revisited instead of silently shrinking.
      expect(m.found.letter, `${where}: letter found`).toBe(true);
      lines.push(
        `${where}: run ${m.runScroll}/${m.runClient} w${m.runScrollW}/${m.runClientW}, ` +
          `item ${m.itemScroll}/${m.itemClient} w${m.itemScrollW}/${m.itemClientW}, ` +
          `cells ${m.choices.map((c) => `${Math.round(c.width)}x${Math.round(c.height)}`).join(' ')}, ` +
          `emoji ${m.emojiPx.map((n) => Math.round(n)).join('/')}, ` +
          `images ${m.imagePx.map((i) => `${Math.round(i.width)}x${Math.round(i.height)}`).join('/')}`,
      );
      // Every part must be found before it is measured: a missing part
      // used to be skipped silently because its box is zero-sized.
      for (const part of ['cue', 'listen', 'check']) {
        expect(m.found[part], `${where}: ${part} found`).toBe(true);
      }
      if (state === 'answered') {
        expect(m.glossLines, `${where}: gloss lines found`).toBeGreaterThan(0);
        expect(m.found.feedback, `${where}: feedback found`).toBe(true);
        expect(m.found.next, `${where}: next button found`).toBe(true);
      }
      if (m.runScrollW > m.runClientW) {
        failures.push(`${where}: run scrolls sideways ${m.runScrollW}/${m.runClientW}`);
      }
      if (m.itemScrollW > m.itemClientW) {
        failures.push(`${where}: item area scrolls sideways ${m.itemScrollW}/${m.itemClientW}`);
      }
      if (
        m.runBox.left < -1 ||
        m.runBox.top < -1 ||
        m.runBox.right > m.viewport.width + 1 ||
        m.runBox.bottom > m.viewport.height + 1
      ) {
        failures.push(`${where}: run box outside the viewport`);
      }
      for (const overlap of m.overlaps) failures.push(`${where}: ${overlap}`);
      if (!frame.scrolls) {
        if (m.runScroll > m.runClient) {
          failures.push(`${where}: run scrolls ${m.runScroll}/${m.runClient}`);
        }
        if (m.itemScroll > m.itemClient + 1) {
          failures.push(`${where}: item area scrolls ${m.itemScroll}/${m.itemClient}`);
        }
        for (const out of m.outside) failures.push(`${where}: ${out}`);
      } else {
        if (m.runScroll > m.runClient) {
          failures.push(`${where}: run scrolls ${m.runScroll}/${m.runClient}`);
        }
        // The scrolling frame still keeps every board part inside the
        // run sideways; the feedback line is squeezed out sideways by
        // the footer at this width on every kind, so it is not counted.
        for (const out of m.outsideX) {
          if (!out.startsWith('p.english-feedback')) failures.push(`${where}: ${out}`);
        }
      }
      expect(m.choices.length, `${where}: pictures on the board`).toBe(6);
      for (const cell of m.choices) {
        if (cell.width < 64 || cell.height < 64) {
          failures.push(
            `${where}: picture cell ${Math.round(cell.width)}x${Math.round(cell.height)} under 64 px`,
          );
        }
      }
      for (const px of m.emojiPx) {
        if (px < 48) failures.push(`${where}: emoji picture ${Math.round(px)} px under 48 px`);
      }
      for (const img of m.imagePx) {
        if (img.width < 48 || img.height < 48) {
          failures.push(
            `${where}: drawn picture ${Math.round(img.width)}x${Math.round(img.height)} under 48 px`,
          );
        }
      }
      // Pictures read the same size: emoji and drawn pictures may differ
      // by the deliberate compensation for a drawn picture's inner
      // margin (at most 8 px on these frames), never by one filling its
      // cell, and none grows past the short-frame size.
      const picturePx = [...m.emojiPx, ...m.imagePx.map((i) => Math.max(i.width, i.height))];
      expect(picturePx.length, `${where}: pictures measured`).toBe(6);
      const spread = Math.max(...picturePx) - Math.min(...picturePx);
      if (spread > 8) {
        failures.push(
          `${where}: picture sizes ${picturePx.map((n) => Math.round(n)).join('/')} differ by ${Math.round(spread)} px`,
        );
      }
      if (Math.max(...picturePx) > 56) {
        failures.push(
          `${where}: picture ${Math.round(Math.max(...picturePx))} px over the 56 px short-frame size`,
        );
      }
    }
    await page.setViewportSize(home);
  };

  let done = false;
  for (let round = 1; round <= total && !done; round += 1) {
    const kind = (await islandAnswer(page))?.kind ?? '';
    expect(kind, `round ${round} kind`).not.toBe('');
    if (kind === 'same-initial-sound') {
      await checkFrames(`round ${round}`, 'asking');
      await answerRight(page, true);
      await checkFrames(`round ${round}`, 'answered');
    } else {
      await answerRight(page, true);
    }
    done =
      boards.asking.has('emoji') &&
      boards.asking.has('image') &&
      boards.answered.has('emoji') &&
      boards.answered.has('image');
    if (!done && round < total) await nextRound(page, true, round + 1);
  }
  expect(done, 'stage 10 seed 38 dealt both initial-sound boards').toBe(true);
  console.log(`short-frame initial-sound boxes:\n${lines.join('\n')}`);
  expect(failures, 'board parts outside the frame, scrolling, or under size').toEqual([]);
  expect(errors).toEqual([]);
});
