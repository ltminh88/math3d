// English Island drag-to-connect (R145): a match-pairs round is playable by
// dragging a line from a word to its picture (mouse on desktop, real touch
// on tablet) as well as by tapping. Stage 7 opens with a match-pairs round
// (en-topic-family), so the drag tests start there directly. Runs on desktop
// + tablet-portrait + tablet-landscape (iPad is the main device).
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

type IslandState = NonNullable<ReturnType<NonNullable<Window['__game']>['island']['state']>>;
type Expected = NonNullable<ReturnType<NonNullable<Window['__game']>['island']['currentAnswer']>>;

const islandState = (page: Page) =>
  page.evaluate(() => window.__game?.island.state()) as Promise<IslandState | null>;
const islandAnswer = (page: Page) =>
  page.evaluate(() => window.__game?.island.currentAnswer()) as Promise<Expected | null>;

async function tapOrClick(locator: ReturnType<Page['locator']>, tap: boolean): Promise<void> {
  if (tap) await locator.tap();
  else await locator.click();
}

async function boot(page: Page): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window && !!window.__game?.island);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
}

async function startIsland(page: Page, stage: number, seed: number): Promise<void> {
  await page.evaluate(([s, sd]) => window.__game?.island.start(s, sd), [stage, seed] as const);
  await expect(page.locator('.english-run')).toBeVisible();
}

/** Tap the right answer for the current item (one action per kind). */
async function answerRight(page: Page, tap: boolean): Promise<void> {
  const expected = await islandAnswer(page);
  if (!expected) throw new Error('no current answer');
  if (
    expected.kind === 'listen-pick-picture' ||
    expected.kind === 'letter-pick' ||
    expected.kind === 'listen-choose-sentence' ||
    expected.kind === 'read-and-answer'
  ) {
    await tapOrClick(page.locator('.english-choice-grid .english-choice').nth(expected.index), tap);
  } else if (expected.kind === 'fill-pattern') {
    await tapOrClick(page.locator('.english-choice-grid .english-choice').nth(expected.index), tap);
  } else if (expected.kind === 'match-pairs') {
    for (const pair of expected.pairs) {
      await tapOrClick(
        page
          .locator('.english-pair-column')
          .nth(0)
          .getByRole('button', { name: pair.word, exact: true }),
        tap,
      );
      await tapOrClick(
        page
          .locator('.english-pair-column')
          .nth(1)
          .getByRole('button', { name: pair.word, exact: true }),
        tap,
      );
    }
  } else {
    if (expected.kind !== 'order-words' && expected.kind !== 'same-initial-sound')
      throw new Error(`answer helper: unexpected kind ${expected.kind}`);
    for (const word of expected.words) {
      await tapOrClick(page.getByRole('button', { name: word, exact: true }), tap);
    }
    await tapOrClick(page.locator('.english-check'), tap);
  }
  await expect(page.locator('.english-next')).toBeVisible();
}

async function nextRound(page: Page, tap: boolean): Promise<void> {
  await tapOrClick(page.locator('.english-next'), tap);
  await expect(page.locator('.english-next')).toBeHidden();
}

/** Play rounds until a match-pairs round appears (stage 7 opens with one). */
async function findMatchPairs(
  page: Page,
  tap: boolean,
): Promise<Extract<Expected, { kind: 'match-pairs' }>> {
  for (let round = 1; round <= 8; round++) {
    const state = await islandState(page);
    if (!state || state.done) break;
    if (state.kind === 'match-pairs') {
      const expected = await islandAnswer(page);
      if (!expected) throw new Error('no current answer');
      if (expected.kind !== 'match-pairs') throw new Error('answer kind mismatch');
      return expected;
    }
    await answerRight(page, tap);
    await nextRound(page, tap);
  }
  throw new Error('no match-pairs round in 8 rounds');
}

const wordButton = (page: Page, word: string) =>
  page.locator('.english-pair-column').nth(0).getByRole('button', { name: word, exact: true });
const pictureButton = (page: Page, word: string) =>
  page.locator('.english-pair-column').nth(1).getByRole('button', { name: word, exact: true });

/** A real drag from a word cell to a point: mouse on desktop, CDP touch on tablet. */
async function dragWordTo(
  page: Page,
  word: string,
  to: { x: number; y: number },
  touch: boolean,
): Promise<void> {
  const from = await wordButton(page, word).boundingBox();
  if (!from) throw new Error('word button has no box');
  const sx = from.x + from.width / 2;
  const sy = from.y + from.height / 2;
  if (touch) {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: sx, y: sy, id: 1 }],
    });
    const steps = 12;
    for (let i = 1; i <= steps; i++) {
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [
          { x: sx + ((to.x - sx) * i) / steps, y: sy + ((to.y - sy) * i) / steps, id: 1 },
        ],
      });
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else {
    await page.mouse.move(sx, sy);
    await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: 12 });
    await page.mouse.up();
  }
}

async function dragWordToPicture(page: Page, word: string, touch: boolean): Promise<void> {
  const to = await pictureButton(page, word).boundingBox();
  if (!to) throw new Error('picture button has no box');
  await dragWordTo(page, word, { x: to.x + to.width / 2, y: to.y + to.height / 2 }, touch);
}

/** Slip from the word cell's centre by (dx, dy) and release, still on the cell. */
async function slipWordBy(
  page: Page,
  word: string,
  dx: number,
  dy: number,
  touch: boolean,
): Promise<void> {
  const from = await wordButton(page, word).boundingBox();
  if (!from) throw new Error('word button has no box');
  await dragWordTo(
    page,
    word,
    { x: from.x + from.width / 2 + dx, y: from.y + from.height / 2 + dy },
    touch,
  );
}

const linkLines = (page: Page) => page.locator('.english-pair-links line:not(.drag):not(.flash)');
const isTouch = (page: Page) =>
  page.evaluate(() => navigator.maxTouchPoints > 0) as Promise<boolean>;

test('R145: a correct drag connects the word to its picture and draws a line', async ({ page }) => {
  await boot(page);
  const touch = await isTouch(page);
  await startIsland(page, 7, 2);
  const expected = await findMatchPairs(page, touch);
  for (const [index, pair] of expected.pairs.entries()) {
    await dragWordToPicture(page, pair.word, touch);
    await expect(wordButton(page, pair.word)).toHaveClass(/matched/);
    await expect(pictureButton(page, pair.word)).toHaveClass(/matched/);
    await expect(linkLines(page)).toHaveCount(index + 1);
  }
  await expect(page.locator('.english-next')).toBeVisible();
});

test('R145: a wrong drag flashes red and counts one miss, then the round stays playable', async ({
  page,
}) => {
  await boot(page);
  const touch = await isTouch(page);
  await startIsland(page, 7, 2);
  const expected = await findMatchPairs(page, touch);
  const [first, second] = expected.pairs;
  if (!first || !second) throw new Error('match-pairs needs 2 pairs');
  // Drag the first word onto the second word's picture: a wrong pair.
  const wrongBox = await pictureButton(page, second.word).boundingBox();
  if (!wrongBox) throw new Error('picture button has no box');
  await dragWordTo(
    page,
    first.word,
    { x: wrongBox.x + wrongBox.width / 2, y: wrongBox.y + wrongBox.height / 2 },
    touch,
  );
  // The red flash is transient (1.5 s), so check it before the class
  // assertions: on a slow tablet those two expects can outlast the flash.
  await expect(page.locator('.english-pair-links line.flash')).toHaveCount(1);
  await expect(wordButton(page, first.word)).toHaveClass(/wrong/);
  await expect(pictureButton(page, second.word)).toHaveClass(/wrong/);
  await expect(page.locator('.english-pair-links line.flash')).toHaveCount(0, { timeout: 3000 });
  await expect(page.locator('.english-next')).toBeHidden();
  // The round stays playable: the same word drags correctly now.
  await dragWordToPicture(page, first.word, touch);
  await expect(wordButton(page, first.word)).toHaveClass(/matched/);
  await expect(linkLines(page)).toHaveCount(1);
});

test('R145: releasing outside any picture counts as nothing', async ({ page }) => {
  await boot(page);
  const touch = await isTouch(page);
  await startIsland(page, 7, 2);
  const expected = await findMatchPairs(page, touch);
  const [first] = expected.pairs;
  if (!first) throw new Error('match-pairs needs 1 pair');
  const cue = await page.locator('.english-cue').boundingBox();
  if (!cue) throw new Error('cue has no box');
  await dragWordTo(
    page,
    first.word,
    { x: cue.x + cue.width / 2, y: cue.y + cue.height / 2 },
    touch,
  );
  await expect(page.locator('.english-pair-links line')).toHaveCount(0);
  await expect(page.locator('.english-pair-column .wrong')).toHaveCount(0);
  await expect(page.locator('.english-pair-column .selected')).toHaveCount(0);
  const state = await islandState(page);
  expect(state?.kind).toBe('match-pairs');
  // Nothing was consumed: the tap path still solves the round.
  await tapOrClick(wordButton(page, first.word), touch);
  await tapOrClick(pictureButton(page, first.word), touch);
  await expect(wordButton(page, first.word)).toHaveClass(/matched/);
});

test('R145: tap word then tap picture still works and draws the line', async ({ page }) => {
  await boot(page);
  const touch = await isTouch(page);
  await startIsland(page, 7, 2);
  const expected = await findMatchPairs(page, touch);
  for (const [index, pair] of expected.pairs.entries()) {
    await tapOrClick(wordButton(page, pair.word), touch);
    await tapOrClick(pictureButton(page, pair.word), touch);
    await expect(wordButton(page, pair.word)).toHaveClass(/matched/);
    await expect(linkLines(page)).toHaveCount(index + 1);
  }
  await expect(page.locator('.english-next')).toBeVisible();
});

/** The line endpoints follow the buttons: word right edge → picture left edge. */
async function lineGeometryMatches(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const cols = document.querySelector('.english-pair-columns');
    const line = document.querySelector('.english-pair-links line');
    const word = document.querySelector('.english-pair-word.matched');
    const picture = document.querySelector('.english-pair-picture.matched');
    if (!cols || !line || !word || !picture) return false;
    const col = cols.getBoundingClientRect();
    const from = word.getBoundingClientRect();
    const to = picture.getBoundingClientRect();
    const close = (a: number, b: number) => Math.abs(a - b) < 2;
    return (
      close(Number(line.getAttribute('x1')), from.right - col.left) &&
      close(Number(line.getAttribute('y1')), from.top + from.height / 2 - col.top) &&
      close(Number(line.getAttribute('x2')), to.left - col.left) &&
      close(Number(line.getAttribute('y2')), to.top + to.height / 2 - col.top)
    );
  });
}

test('R145: a matched line stays glued to its cells after a resize', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'viewport resize is a desktop check');
  await boot(page);
  await startIsland(page, 7, 2);
  const expected = await findMatchPairs(page, false);
  const [first] = expected.pairs;
  if (!first) throw new Error('match-pairs needs 1 pair');
  await dragWordToPicture(page, first.word, false);
  await expect(linkLines(page)).toHaveCount(1);
  expect(await lineGeometryMatches(page)).toBe(true);
  await page.setViewportSize({ width: 900, height: 700 });
  await expect.poll(() => lineGeometryMatches(page), { timeout: 5000 }).toBe(true);
});

test('a tap that slips on the word cell still selects it', async ({ page }) => {
  await boot(page);
  const touch = await isTouch(page);
  await startIsland(page, 7, 2);
  const expected = await findMatchPairs(page, touch);
  const [first] = expected.pairs;
  if (!first) throw new Error('match-pairs needs 1 pair');
  for (const [dx, dy] of [
    [12, 0],
    [20, 0],
    [30, 0],
    [14, 14],
  ] as const) {
    await slipWordBy(page, first.word, dx, dy, touch);
    await expect(wordButton(page, first.word)).toHaveClass(/selected/);
    // Deselect with a plain tap so the next slip starts from nothing.
    await tapOrClick(wordButton(page, first.word), touch);
    await expect(wordButton(page, first.word)).not.toHaveClass(/selected/);
  }
  // A real drag to the picture still connects after the slips.
  await dragWordToPicture(page, first.word, touch);
  await expect(wordButton(page, first.word)).toHaveClass(/matched/);
  await expect(linkLines(page)).toHaveCount(1);
});

test('a slipped tap on the word still matches a picture already selected', async ({ page }) => {
  await boot(page);
  const touch = await isTouch(page);
  await startIsland(page, 7, 2);
  const expected = await findMatchPairs(page, touch);
  const [first] = expected.pairs;
  if (!first) throw new Error('match-pairs needs 1 pair');
  await tapOrClick(pictureButton(page, first.word), touch);
  await expect(pictureButton(page, first.word)).toHaveClass(/selected/);
  await slipWordBy(page, first.word, 20, 0, touch);
  await expect(wordButton(page, first.word)).toHaveClass(/matched/);
  await expect(pictureButton(page, first.word)).toHaveClass(/matched/);
  await expect(linkLines(page)).toHaveCount(1);
});

/** Slip from the picture cell's centre by (dx, dy) and release, still on the cell. */
async function slipPictureBy(
  page: Page,
  word: string,
  dx: number,
  dy: number,
  touch: boolean,
): Promise<void> {
  const from = await pictureButton(page, word).boundingBox();
  if (!from) throw new Error('picture button has no box');
  const sx = from.x + from.width / 2;
  const sy = from.y + from.height / 2;
  if (touch) {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: sx, y: sy, id: 1 }],
    });
    const steps = 3;
    for (let i = 1; i <= steps; i++) {
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: sx + (dx * i) / steps, y: sy + (dy * i) / steps, id: 1 }],
      });
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await cdp.detach();
  } else {
    await page.mouse.move(sx, sy);
    await page.mouse.down();
    await page.mouse.move(sx + dx, sy + dy, { steps: 3 });
    await page.mouse.up();
  }
}

test('a tap that slips on the picture cell still selects it and can match', async ({ page }) => {
  await boot(page);
  const touch = await isTouch(page);
  await startIsland(page, 7, 2);
  const expected = await findMatchPairs(page, touch);
  const [first] = expected.pairs;
  if (!first) throw new Error('match-pairs needs 1 pair');
  for (const [dx, dy] of [
    [20, 0],
    [30, 0],
    [14, 14],
  ] as const) {
    await slipPictureBy(page, first.word, dx, dy, touch);
    await expect(pictureButton(page, first.word)).toHaveClass(/selected/);
    // Deselect with a plain tap so the next slip starts from nothing.
    await tapOrClick(pictureButton(page, first.word), touch);
    await expect(pictureButton(page, first.word)).not.toHaveClass(/selected/);
  }
  // A word already selected, then a slipped tap on its picture, matches.
  await tapOrClick(wordButton(page, first.word), touch);
  await expect(wordButton(page, first.word)).toHaveClass(/selected/);
  await slipPictureBy(page, first.word, 20, 0, touch);
  await expect(wordButton(page, first.word)).toHaveClass(/matched/);
  await expect(pictureButton(page, first.word)).toHaveClass(/matched/);
  await expect(linkLines(page)).toHaveCount(1);
});

test('a slipped tap on the word, then a tap on its picture, still matches', async ({ page }) => {
  await boot(page);
  const touch = await isTouch(page);
  // A mouse slip still earns a click, which consumes the flag itself; the
  // swallowed-tap failure only happens when no click follows the slip.
  test.skip(!touch, 'touch only: a mouse slip still sends a click');
  await startIsland(page, 7, 2);
  const expected = await findMatchPairs(page, touch);
  const [first] = expected.pairs;
  if (!first) throw new Error('match-pairs needs 1 pair');
  // One CDP session with the sends pipelined, no waits between gestures:
  // awaiting each send can take longer than the suppression window on a
  // slow machine, and the tap must land inside it, as a child's would.
  // This real tap on the other column must not be swallowed by the word
  // column's flag.
  const wordBox = await wordButton(page, first.word).boundingBox();
  const pictureBox = await pictureButton(page, first.word).boundingBox();
  if (!wordBox || !pictureBox) throw new Error('pair cells have no box');
  const wx = wordBox.x + wordBox.width / 2;
  const wy = wordBox.y + wordBox.height / 2;
  const px = pictureBox.x + pictureBox.width / 2;
  const py = pictureBox.y + pictureBox.height / 2;
  const cdp = await page.context().newCDPSession(page);
  const sends: Promise<unknown>[] = [];
  sends.push(
    cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: wx, y: wy, id: 1 }],
    }),
  );
  for (let i = 1; i <= 3; i++) {
    sends.push(
      cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: wx + (20 * i) / 3, y: wy, id: 1 }],
      }),
    );
  }
  sends.push(cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }));
  sends.push(
    cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: px, y: py, id: 1 }],
    }),
  );
  sends.push(cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }));
  await Promise.all(sends);
  await cdp.detach();
  await expect(wordButton(page, first.word)).toHaveClass(/matched/);
  await expect(pictureButton(page, first.word)).toHaveClass(/matched/);
  await expect(linkLines(page)).toHaveCount(1);
});

/** Swipe up from a point with real touch, as a child scrolling the board. */
async function swipeUpFrom(page: Page, x: number, y: number): Promise<void> {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x, y, id: 1 }],
  });
  const steps = 6;
  for (let i = 1; i <= steps; i++) {
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x, y: y - (140 * i) / steps, id: 1 }],
    });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}

test('a swipe starting on a matched cell scrolls the overflowing sentence board', async ({
  page,
}) => {
  await page.setViewportSize({ width: 640, height: 360 });
  await boot(page);
  const touch = await isTouch(page);
  test.skip(!touch, 'scrolling by swipe is a touch check');
  await page.evaluate(
    ([slots, seed, stage]) => window.__game?.island.startWorkbookScript(slots, seed, stage),
    [[{ skillId: 'en-lwb-sentence-match', kind: 'match-pairs' }], 2, 12] as const,
  );
  await expect(page.locator('.english-pair-columns--sentences')).toBeVisible();
  const expected = await islandAnswer(page);
  if (expected?.kind !== 'match-pairs') throw new Error('no sentence-match round');
  for (const pair of expected.pairs) {
    await tapOrClick(wordButton(page, pair.word), touch);
    await tapOrClick(pictureButton(page, pair.word), touch);
  }
  await expect(page.locator('.english-next')).toBeVisible();
  // The answered board is taller than this small screen, so it must scroll.
  const overflow = await page.evaluate(() => {
    const run = document.querySelector('.english-run');
    if (!run) return 0;
    run.scrollTop = 0;
    return run.scrollHeight - run.clientHeight;
  });
  expect(overflow).toBeGreaterThan(0);
  // Start the swipe on a matched (locked) cell that is on screen.
  const start = await page.evaluate(() => {
    for (const cell of document.querySelectorAll('.english-pair-word.matched')) {
      const r = cell.getBoundingClientRect();
      if (r.top >= 0 && r.bottom <= window.innerHeight) {
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      }
    }
    return null;
  });
  if (!start) throw new Error('no matched cell on screen to swipe from');
  await swipeUpFrom(page, start.x, start.y);
  await expect
    .poll(() => page.evaluate(() => document.querySelector('.english-run')?.scrollTop ?? 0))
    .toBeGreaterThan(0);
});
