// Low portrait phones (375x667 and 390x664, browser chrome showing) are
// shorter than the 360x740 frame the other no-scroll specs measure, and
// five kinds overflowed there: trace-letter pushed its hint button below
// the panel edge, word-search scrolled inside the item while still
// asking, number-pictures scrolled after a wrong order, and
// listen-pick-picture and case-pair ran a few px over. Each kind is
// measured asking and after a wrong try with both hint rungs showing
// (word-search and trace-letter take the hint only; number-pictures has
// no hint button), in the real level layer with the panel's own asking
// classes. Cells keep their floors: 64 px, word-search letters 45 px.
import { type Page, test } from '@playwright/test';
import {
  answerRight,
  islandAnswer,
  nextRound as islandNext,
  islandTotal,
  startPlaying,
} from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { bootForWorkbook, checkButton, picture } from './look-wb-number-pictures-helpers';
import { currentAnswer, nextRound } from './look-wb-variants-helpers';
import { type Press, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 3 });

const SIZES = [
  [375, 667],
  [390, 664],
] as const;

interface Measured {
  run: number;
  panel: number;
  item: number;
  sideways: number;
  smallest: number;
  narrowest: number;
  clipped: string[];
}

async function measure(page: Page, cells: string): Promise<Measured> {
  return page.evaluate(async (cellSelector) => {
    await document.fonts.ready;
    await Promise.all(
      document
        .getAnimations()
        .filter((a) => Number.isFinite(Number(a.effect?.getComputedTiming().endTime)))
        .map((a) => a.finished.catch(() => undefined)),
    );
    for (const el of document.querySelectorAll('.english-run, .english-run__item')) {
      el.scrollTop = 0;
      el.scrollLeft = 0;
    }
    const run = document.querySelector('.english-run');
    const panel = document.getElementById('english-test-run');
    const item = run?.querySelector('.english-run__item');
    if (!run || !panel || !item) throw new Error('run, panel or item missing');
    const runBox = run.getBoundingClientRect();
    const clipped: string[] = [];
    for (const selector of ['.english-hint', '.english-run__footer', '.english-feedback']) {
      for (const el of run.querySelectorAll(selector)) {
        const box = el.getBoundingClientRect();
        if (box.width === 0 || box.height === 0) continue;
        if (box.bottom > runBox.bottom + 1 || box.top < runBox.top - 1) {
          clipped.push(
            `${selector} [${Math.round(box.top)},${Math.round(box.bottom)}] ` +
              `outside run [${Math.round(runBox.top)},${Math.round(runBox.bottom)}]`,
          );
        }
      }
    }
    const targets = [...run.querySelectorAll(cellSelector)];
    return {
      run: run.scrollHeight - run.clientHeight,
      panel: panel.scrollHeight - panel.clientHeight,
      item: item.scrollHeight - item.clientHeight,
      sideways: Math.max(run.scrollWidth - run.clientWidth, item.scrollWidth - item.clientWidth),
      smallest: Math.min(...targets.map((el) => el.getBoundingClientRect().height)),
      narrowest: Math.min(...targets.map((el) => el.getBoundingClientRect().width)),
      clipped,
    };
  }, cells);
}

class Checker {
  failures: string[] = [];
  lines: string[] = [];

  constructor(
    private page: Page,
    private cells: string,
    private floor: number,
  ) {}

  async check(label: string): Promise<void> {
    const m = await measure(this.page, this.cells);
    const line =
      `${label}: run +${m.run}, panel +${m.panel}, item +${m.item}, sideways ${m.sideways}, ` +
      `smallest ${Math.round(m.smallest)}x${Math.round(m.narrowest)}px`;
    this.lines.push(line);
    console.log(line);
    if (m.run > 1) this.failures.push(`${label}: run overflows ${m.run}px`);
    if (m.panel > 1) this.failures.push(`${label}: panel overflows ${m.panel}px`);
    if (m.item > 1) this.failures.push(`${label}: item scrolls ${m.item}px`);
    if (m.sideways > 1) this.failures.push(`${label}: sideways ${m.sideways}px`);
    if (m.smallest < this.floor) {
      this.failures.push(`${label}: smallest ${Math.round(m.smallest)}px < ${this.floor}px`);
    }
    if (m.narrowest < this.floor) {
      this.failures.push(`${label}: narrowest ${Math.round(m.narrowest)}px < ${this.floor}px`);
    }
    for (const problem of m.clipped) this.failures.push(`${label}: ${problem}`);
  }
}

/** Presses a target that may sit below the fold while the board overflows. */
function tapper(page: Page, press: Press): Press {
  return async (target) => {
    const box = await target.boundingBox();
    const size = page.viewportSize();
    const inside =
      box !== null &&
      size !== null &&
      box.x >= 0 &&
      box.y >= 0 &&
      box.x + box.width <= size.width &&
      box.y + box.height <= size.height;
    if (!inside) await target.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await press(target);
  };
}

async function hints(page: Page, tap: Press): Promise<void> {
  const hint = page.locator('.english-hint');
  if ((await hint.count()) === 0 || !(await hint.isVisible())) return;
  await tap(hint);
  if (await hint.isVisible()) await tap(hint);
}

async function bootWorkbook(page: Page, press: Press, stage: number): Promise<void> {
  await bootForWorkbook(page, press, stage);
  expect(await page.evaluate(() => window.__game?.enterLevel('look'))).toBe('entered');
  await expect(page.locator('.look-panel')).toBeVisible();
}

async function intoLookPanel(page: Page): Promise<void> {
  await page.evaluate(() => {
    const layer = document.querySelector('.level-layer');
    const el = document.getElementById('english-test-run');
    if (!layer || !el) throw new Error('level layer or test run missing');
    for (const panel of layer.querySelectorAll('.look-panel')) {
      if (panel !== el) panel.remove();
    }
    el.className = 'look-panel glass english-panel--asking';
    el.style.cssText = 'z-index: 10000';
    layer.appendChild(el);
  });
}

test('workbook kinds fit low portrait phones without inner scrolling', async ({ page }, info) => {
  test.skip(
    info.project.name !== 'desktop-chromium' && info.project.name !== 'tablet-portrait',
    'resized frames run on desktop and tablet portrait',
  );
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const tap = tapper(page, press);
  const failures: string[] = [];
  const lines: string[] = [];

  // Word-search: a wrong line, then both hint rungs.
  await bootWorkbook(page, press, 13);
  await page.evaluate(
    ([slots, seed, stage]) => window.__game?.island.startWorkbookScript(slots, seed, stage),
    [
      Array.from(
        { length: 2 },
        () => ({ skillId: 'en-lwb-word-search', kind: 'word-search' }) as const,
      ),
      5,
      13,
    ] as const,
  );
  await intoLookPanel(page);
  await expect(page.locator('.english-widget[data-kind="word-search"]')).toBeVisible();
  const ws = new Checker(page, '.english-ws-cell, .english-ws-word', 44);
  let round = 1;
  for (const [width, height] of SIZES) {
    await page.setViewportSize({ width, height });
    await ws.check(`word-search ${width}x${height} asking`);
    const expected = await currentAnswer(page);
    if (expected?.kind !== 'word-search') throw new Error('no word-search answer');
    const { from } = expected.words[0] as { from: number; to: number };
    const row = Math.floor(from / 7);
    const wrongTo = Array.from({ length: 7 }, (_, c) => row * 7 + c).find(
      (c) =>
        Math.abs(c - from) >= 2 &&
        !expected.words.some(
          (e) => (e.from === from && e.to === c) || (e.to === from && e.from === c),
        ),
    );
    if (wrongTo === undefined) throw new Error('no wrong line from the first word');
    await tap(page.locator(`.english-ws-cell[data-cell="${from}"]`));
    await tap(page.locator(`.english-ws-cell[data-cell="${wrongTo}"]`));
    await hints(page, tap);
    await ws.check(`word-search ${width}x${height} wrong+hint`);
    if (width === 375) {
      round += 1;
      // Finish the board so the next round deals.
      for (const word of expected.words) {
        await tap(page.locator(`.english-ws-cell[data-cell="${word.from}"]`));
        await tap(page.locator(`.english-ws-cell[data-cell="${word.to}"]`));
      }
      await nextRound(page, tap, round);
    }
  }
  failures.push(...ws.failures);
  lines.push(...ws.lines);
  await page.evaluate(() => window.__game?.island.abort());

  // Number-pictures: a wrong order (the status line shows; no hint button).
  let npSeed = 0;
  for (let seed = 1; seed <= 40 && npSeed === 0; seed++) {
    await page.evaluate(
      ([slots, sd, stage]) => window.__game?.island.startWorkbookScript(slots, sd, stage),
      [
        Array.from(
          { length: 4 },
          () => ({ skillId: 'en-lwb-picture-order', kind: 'number-pictures' }) as const,
        ),
        seed,
        12,
      ] as const,
    );
    await intoLookPanel(page);
    await expect(page.locator('.english-widget[data-kind="number-pictures"]')).toBeVisible();
    if ((await page.locator('.english-np-picture').count()) === 4) npSeed = seed;
    else await page.evaluate(() => window.__game?.island.abort());
  }
  expect(npSeed, 'a 4-picture board in seeds 1-40').toBeGreaterThan(0);
  const np = new Checker(page, '.english-np-picture', 64);
  round = 1;
  for (const [width, height] of SIZES) {
    await page.setViewportSize({ width, height });
    await np.check(`number-pictures ${width}x${height} asking`);
    const expected = await currentAnswer(page);
    if (expected?.kind !== 'number-pictures') throw new Error('no number-pictures answer');
    const right = [...expected.order];
    const wrong = [...right.slice(0, -2), right[right.length - 1], right[right.length - 2]];
    for (const index of wrong) await tap(picture(page, index as number));
    await tap(checkButton(page));
    await expect(page.locator('.english-np-picture.wrong')).toHaveCount(2);
    await np.check(`number-pictures ${width}x${height} wrong`);
    if (width === 375) {
      round += 1;
      const a = right[0] as number;
      await tap(picture(page, a));
      await tap(picture(page, a));
      await tap(checkButton(page));
      await nextRound(page, tap, round);
    }
  }
  failures.push(...np.failures);
  lines.push(...np.lines);
  await page.evaluate(() => window.__game?.island.abort());

  // Case-pair: a wrong check, then both hint rungs.
  await page.evaluate(
    ([slots, seed, stage]) => window.__game?.island.startWorkbookScript(slots, seed, stage),
    [
      Array.from(
        { length: 2 },
        () => ({ skillId: 'en-lwb-case-pair', kind: 'case-pair' }) as const,
      ),
      5,
      4,
    ] as const,
  );
  await intoLookPanel(page);
  await expect(page.locator('.english-widget[data-kind="case-pair"]')).toBeVisible();
  const cp = new Checker(page, '.english-cp-option', 64);
  round = 1;
  for (const [width, height] of SIZES) {
    await page.setViewportSize({ width, height });
    await cp.check(`case-pair ${width}x${height} asking`);
    const expected = await currentAnswer(page);
    if (expected?.kind !== 'case-pair') throw new Error('no case-pair answer');
    const wrong = expected.index === 0 ? 1 : 0;
    await tap(page.locator(`.english-cp-option[data-option-index="${wrong}"]`));
    await tap(page.locator('.english-cp-check'));
    await hints(page, tap);
    await cp.check(`case-pair ${width}x${height} wrong+hint`);
    if (width === 375) {
      round += 1;
      await tap(page.locator(`.english-cp-option[data-option-index="${expected.index}"]`));
      await tap(page.locator('.english-cp-check'));
      await nextRound(page, tap, round);
    }
  }
  failures.push(...cp.failures);
  lines.push(...cp.lines);

  console.log(`low-portrait workbook heights:\n${lines.join('\n')}`);
  expect(failures, 'states that scroll, clip or shrink a cell').toEqual([]);
  expect(errors).toEqual([]);
});

test('CEC kinds fit low portrait phones without inner scrolling', async ({ page }, info) => {
  test.skip(
    info.project.name !== 'desktop-chromium' && info.project.name !== 'tablet-portrait',
    'resized frames run on desktop and tablet portrait',
  );
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const tap = tapper(page, press);
  const failures: string[] = [];
  const lines: string[] = [];
  await startPlaying(page);
  expect(await page.evaluate(() => window.__game?.enterLevel('island'))).toBe('entered');
  await expect(page.locator('.island-panel')).toBeVisible();

  const runs = [
    {
      stage: 1,
      seed: 3,
      kind: 'listen-pick-picture',
      cells: '.english-choice-grid .english-choice',
      floor: 64,
    },
    { stage: 10, seed: 38, kind: 'trace-letter', cells: '.trace-dot', floor: 44 },
  ] as const;

  for (const run of runs) {
    await page.evaluate(([stage, seed]) => window.__game?.island.start(stage, seed), [
      run.stage,
      run.seed,
    ] as const);
    await page.evaluate((tall) => {
      const layer = document.querySelector('.level-layer');
      const el = document.getElementById('english-test-run');
      if (!layer || !el) throw new Error('level layer or test run missing');
      for (const panel of layer.querySelectorAll('.island-panel')) {
        if (panel !== el) panel.remove();
      }
      el.className = `island-panel glass english-panel--asking${tall ? ' island-panel--tall' : ''}`;
      el.style.cssText = 'z-index: 10000';
      layer.appendChild(el);
    }, run.kind === 'trace-letter');
    await expect(page.locator('.english-run')).toBeVisible();
    await expect.poll(() => islandAnswer(page)).not.toBeNull();
    const total = await islandTotal(page);
    const checker = new Checker(page, run.cells, run.floor);
    let done = false;
    for (let round = 1; round <= total && !done; round += 1) {
      const kind = (await islandAnswer(page))?.kind ?? '';
      if (kind !== run.kind) {
        await answerRight(page, false);
        if (round < total) await islandNext(page, false, round + 1);
        continue;
      }
      for (const [width, height] of SIZES) {
        await page.setViewportSize({ width, height });
        await checker.check(`${run.kind} ${width}x${height} asking`);
      }
      if (run.kind === 'listen-pick-picture') {
        const expected = await islandAnswer(page);
        if (expected?.kind !== 'listen-pick-picture') throw new Error('no listen answer');
        const wrong = expected.index === 0 ? 1 : 0;
        await tap(page.locator('.english-choice-grid .english-choice').nth(wrong));
        await page.waitForTimeout(400);
      }
      await hints(page, tap);
      for (const [width, height] of SIZES) {
        await page.setViewportSize({ width, height });
        await checker.check(`${run.kind} ${width}x${height} wrong+hint`);
      }
      done = true;
    }
    expect(done, `stage ${run.stage} seed ${run.seed} dealt ${run.kind}`).toBe(true);
    failures.push(...checker.failures);
    lines.push(...checker.lines);
  }

  console.log(`low-portrait CEC heights:\n${lines.join('\n')}`);
  expect(failures, 'states that scroll, clip or shrink a cell').toEqual([]);
  expect(errors).toEqual([]);
});
