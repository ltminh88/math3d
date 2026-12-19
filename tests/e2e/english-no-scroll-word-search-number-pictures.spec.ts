// Word-search and number-pictures must fit the asking panel without
// scrolling inside it, in every state: asking, after a wrong try, solved
// (gloss lines showing) and, for number-pictures, revealed. Word-search
// has no reveal (a wrong line never spends the last try). The seeded run is moved into
// the real level layer with the look panel's own asking classes, because
// the full-screen test frame is taller than the panel a phone gives the
// board. Measured at the six frames the boards must fit: 412x839,
// 360x740, 844x390, 740x360, iPad portrait 834x1194 and iPad landscape
// 1194x834. Scroll heights alone miss clipped or covered text, so the
// visible lines and boards are also box-checked: inside the run's visible
// box and clear of the header, the feedback line and the footer. Touch
// floors: a letter cell and a word button stay at least 44 px, a picture
// at least 64 px; on iPad portrait the regular sizes must come back.
import { type Locator, type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { bootForWorkbook, checkButton, picture } from './look-wb-number-pictures-helpers';
import { currentAnswer, feedback, nextRound, runState } from './look-wb-variants-helpers';
import { type Press, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 3 });

const SIZES = [
  [412, 839],
  [360, 740],
  [844, 390],
  [740, 360],
  [834, 1194],
  [1194, 834],
] as const;

interface Measured {
  run: [number, number];
  panel: [number, number];
  item: [number, number];
  sideways: number;
  itemSideways: number;
  smallest: number;
  narrowest: number;
  problems: string[];
}

async function measure(page: Page, cells: string, boxes: string[]): Promise<Measured> {
  return page.evaluate(
    async ([cellSelector, boxSelectors]) => {
      await document.fonts.ready;
      await Promise.all(
        document
          .getAnimations()
          .filter((a) => Number.isFinite(Number(a.effect?.getComputedTiming().endTime)))
          .map((a) => a.finished.catch(() => undefined)),
      );
      for (const el of document.querySelectorAll(
        '.english-run, .english-run__item, #english-test-run',
      )) {
        el.scrollTop = 0;
        el.scrollLeft = 0;
      }
      const run = document.querySelector('.english-run');
      const panel = document.getElementById('english-test-run');
      const item = run?.querySelector('.english-run__item');
      if (!run || !panel || !item) throw new Error('run, panel or item missing');
      const targets = [...run.querySelectorAll(cellSelector)];
      const problems: string[] = [];
      const runBox = run.getBoundingClientRect();
      const visible = (el: Element): boolean => {
        const style = getComputedStyle(el);
        const box = el.getBoundingClientRect();
        return style.display !== 'none' && style.visibility !== 'hidden' && box.height > 0;
      };
      const fmt = (b: DOMRect) =>
        `[${Math.round(b.left)},${Math.round(b.top)} ${Math.round(b.width)}x${Math.round(b.height)}]`;
      const fixed: [string, Element][] = [];
      for (const [name, selector] of [
        ['header', '.english-run__header'],
        ['feedback', '.english-feedback'],
        ['footer', '.english-run__footer'],
      ] as const) {
        const el = run.querySelector(selector);
        if (el && visible(el)) fixed.push([name, el]);
      }
      const checked: [string, Element][] = [];
      for (const selector of boxSelectors) {
        run.querySelectorAll(selector).forEach((el, i) => {
          if (visible(el)) checked.push([`${selector}${i > 0 ? ` ${i + 1}` : ''}`, el]);
        });
      }
      for (const [name, el] of checked) {
        const box = el.getBoundingClientRect();
        if (
          box.top < runBox.top - 1 ||
          box.bottom > runBox.bottom + 1 ||
          box.left < runBox.left - 1 ||
          box.right > runBox.right + 1
        ) {
          problems.push(`${name} ${fmt(box)} outside run ${fmt(runBox)}`);
        }
        for (const [fixedName, fixedEl] of fixed) {
          const other = fixedEl.getBoundingClientRect();
          const overlapX = Math.min(box.right, other.right) - Math.max(box.left, other.left);
          const overlapY = Math.min(box.bottom, other.bottom) - Math.max(box.top, other.top);
          if (overlapX > 1 && overlapY > 1) {
            problems.push(`${name} ${fmt(box)} overlaps ${fixedName} ${fmt(other)}`);
          }
        }
      }
      return {
        run: [run.scrollHeight, run.clientHeight],
        panel: [panel.scrollHeight, panel.clientHeight],
        item: [item.scrollHeight, item.clientHeight],
        sideways: run.scrollWidth - run.clientWidth,
        itemSideways: item.scrollWidth - item.clientWidth,
        smallest: Math.min(...targets.map((el) => el.getBoundingClientRect().height)),
        narrowest: Math.min(...targets.map((el) => el.getBoundingClientRect().width)),
        problems,
      };
    },
    [cells, boxes] as const,
  );
}

class Checker {
  failures: string[] = [];
  heights: string[] = [];

  constructor(
    private page: Page,
    private cells: string,
    private boxes: string[],
    private floor: number,
    private regularFloor: number,
  ) {}

  async check(label: string, mode: 'fit' | 'item-scroll' = 'fit'): Promise<void> {
    const m = await measure(this.page, this.cells, this.boxes);
    const line =
      `${label}: run ${m.run[0]}/${m.run[1]}, panel ${m.panel[0]}/${m.panel[1]}, ` +
      `item ${m.item[0]}/${m.item[1]}, sideways run ${m.sideways}, item ${m.itemSideways}, ` +
      `smallest ${Math.round(m.smallest)}x${Math.round(m.narrowest)}px`;
    this.heights.push(line);
    console.log(line);
    if (m.run[0] > m.run[1] + 1) {
      this.failures.push(`${label}: run scrollHeight ${m.run[0]} > clientHeight ${m.run[1]}`);
    }
    if (m.panel[0] > m.panel[1] + 1) {
      this.failures.push(`${label}: panel scrollHeight ${m.panel[0]} > clientHeight ${m.panel[1]}`);
    }
    if (mode === 'fit' && m.item[0] > m.item[1] + 1) {
      this.failures.push(`${label}: item scrollHeight ${m.item[0]} > clientHeight ${m.item[1]}`);
    }
    if (m.sideways > 1) this.failures.push(`${label}: run scrolls sideways ${m.sideways}`);
    if (m.itemSideways > 1) {
      this.failures.push(`${label}: english-run__item scrolls sideways ${m.itemSideways}`);
    }
    if (m.smallest < this.floor) {
      this.failures.push(`${label}: smallest ${Math.round(m.smallest)}px < ${this.floor}px`);
    }
    if (m.narrowest < this.floor) {
      this.failures.push(`${label}: narrowest ${Math.round(m.narrowest)}px < ${this.floor}px`);
    }
    if (label.startsWith('834x1194') && m.smallest < this.regularFloor) {
      this.failures.push(
        `${label}: smallest ${Math.round(m.smallest)}px < regular ${this.regularFloor}px`,
      );
    }
    if (mode === 'fit') {
      for (const problem of m.problems) this.failures.push(`${label}: ${problem}`);
    } else {
      for (const problem of await this.itemScrollProblems()) {
        this.failures.push(`${label}: ${problem}`);
      }
    }
  }
  /** Phone-landscape word-search: only the item may scroll. The header,
   * feedback, footer and their buttons stay whole on screen and clear of
   * the item box, and scrolling the item to its end shows the last cell
   * and the word list in full. */
  private async itemScrollProblems(): Promise<string[]> {
    return this.page.evaluate(() => {
      const problems: string[] = [];
      const fmt = (r: DOMRect) =>
        `[${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)}]`;
      const item = document.querySelector('.english-run__item') as HTMLElement;
      const itemBox = item.getBoundingClientRect();
      const fixed = [
        '.english-run__header',
        '.english-feedback',
        '.english-run__footer',
        '.english-check',
        '.english-hint',
        '.english-next',
      ];
      for (const selector of fixed) {
        for (const el of document.querySelectorAll(selector)) {
          const box = el.getBoundingClientRect();
          if (box.width === 0 || box.height === 0) continue;
          if (
            box.left < -1 ||
            box.top < -1 ||
            box.right > window.innerWidth + 1 ||
            box.bottom > window.innerHeight + 1
          ) {
            problems.push(`${selector} ${fmt(box)} outside the screen`);
          }
          const overlapX = Math.min(box.right, itemBox.right) - Math.max(box.left, itemBox.left);
          const overlapY = Math.min(box.bottom, itemBox.bottom) - Math.max(box.top, itemBox.top);
          if (overlapX > 1 && overlapY > 1) {
            problems.push(`${selector} ${fmt(box)} covered by item ${fmt(itemBox)}`);
          }
        }
      }
      item.scrollTop = item.scrollHeight;
      const cells = document.querySelectorAll('.english-ws-cell');
      const last = cells[cells.length - 1]?.getBoundingClientRect();
      if (!last || last.bottom > itemBox.bottom + 1 || last.top < itemBox.top - 1) {
        problems.push(`last cell ${last ? fmt(last) : 'missing'} not shown at item end`);
      }
      const words = document.querySelector('.english-ws-words')?.getBoundingClientRect();
      if (!words || words.bottom > itemBox.bottom + 1 || words.top < itemBox.top - 1) {
        problems.push(`word list ${words ? fmt(words) : 'missing'} not shown at item end`);
      }
      item.scrollTop = 0;
      return problems;
    });
  }
}

/** Boots into the look level and moves the seeded run into its asking panel. */
async function bootIntoPanel(
  page: Page,
  press: Press,
  stage: number,
  start: () => Promise<void>,
): Promise<void> {
  await bootForWorkbook(page, press, stage);
  expect(await page.evaluate(() => window.__game?.enterLevel('look'))).toBe('entered');
  await expect(page.locator('.look-panel')).toBeVisible();
  await start();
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

/** Presses a target that may sit below the fold while the board still overflows:
 * scroll it into view first (the measure step resets the scroll). */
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

const WS_SLOT = { skillId: 'en-lwb-word-search', kind: 'word-search' } as const;
const WS_SIZE = 7;
const cell = (page: Page, index: number): Locator =>
  page.locator(`.english-ws-cell[data-cell="${index}"]`);

async function wordEnds(page: Page): Promise<{ from: number; to: number }[]> {
  const expected = await currentAnswer(page);
  if (expected?.kind !== 'word-search') throw new Error('no word-search answer');
  return [...expected.words];
}

test('word-search: every state fits the asking panel without inner scrolling', async ({
  page,
}, info) => {
  test.skip(
    info.project.name !== 'desktop-chromium' && info.project.name !== 'tablet-portrait',
    'resized frames run on desktop and tablet portrait',
  );
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await bootIntoPanel(page, press, 13, async () => {
    await page.evaluate(
      ([slots, seed, stage]) => window.__game?.island.startWorkbookScript(slots, seed, stage),
      [Array.from({ length: SIZES.length }, () => WS_SLOT), 5, 13] as const,
    );
  });
  await expect(page.locator('.english-widget[data-kind="word-search"]')).toBeVisible();
  expect((await runState(page))?.skillId).toBe('en-lwb-word-search');
  const tap = tapper(page, press);
  const checker = new Checker(
    page,
    '.english-ws-cell, .english-ws-word',
    ['.english-cue', '.english-ws-words', '.english-ws-frame', '.english-gloss__line'],
    44,
    52,
  );

  let round = 1;
  for (const [width, height] of SIZES) {
    const label = `${width}x${height}`;
    await page.setViewportSize({ width, height });
    // Phone landscape scrolls inside the item by design: a 7x7 grid at
    // the 45 px compact cell size is 315 px tall, taller than the item
    // row the panel leaves (226 px at 740x360, 256 px at 844x390), and
    // cells stay at least 44 px. There the check is the item-scroll mode: run and
    // panel never scroll, the header, feedback, footer and their
    // buttons stay whole on screen, and the item's end shows the last
    // cell and the word list. Every other frame asserts the full fit.
    const mode = height > 520 ? 'fit' : 'item-scroll';
    await checker.check(`${label} asking`, mode);
    const ends = await wordEnds(page);
    const { from } = ends[0] as { from: number; to: number };
    const row = Math.floor(from / WS_SIZE);
    const wrongTo = Array.from({ length: WS_SIZE }, (_, c) => row * WS_SIZE + c).find(
      (c) =>
        Math.abs(c - from) >= 2 &&
        !ends.some((e) => (e.from === from && e.to === c) || (e.to === from && e.from === c)),
    );
    if (wrongTo === undefined) throw new Error('no wrong line from the first word');
    await tap(cell(page, from));
    await tap(cell(page, wrongTo));
    await expect(feedback(page)).toHaveText(
      'Các chữ này chưa phải một từ cần tìm. Bạn nhìn kĩ rồi tìm lại nhé.',
    );
    await checker.check(`${label} after-wrong`, mode);
    for (const word of ends) {
      await tap(cell(page, word.from));
      await tap(cell(page, word.to));
    }
    await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
    await expect(page.locator('.english-gloss')).toBeVisible();
    await checker.check(`${label} solved`, mode);
    if (label === '740x360' || label === '412x839') {
      await page.screenshot({ path: info.outputPath(`word-search-${label}-solved.png`) });
    }
    if (label !== '1194x834') {
      round += 1;
      await nextRound(page, tap, round);
    }
  }
  console.log(`word-search no-scroll heights:\n${checker.heights.join('\n')}`);
  expect(checker.failures, 'states that scroll, clip, cover text or shrink a cell').toEqual([]);
  expect(errors).toEqual([]);
});

const NP_SLOT = { skillId: 'en-lwb-picture-order', kind: 'number-pictures' } as const;

test('number-pictures: every state fits the asking panel without inner scrolling', async ({
  page,
}, info) => {
  test.skip(
    info.project.name !== 'desktop-chromium' && info.project.name !== 'tablet-portrait',
    'resized frames run on desktop and tablet portrait',
  );
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await bootIntoPanel(page, press, 12, async () => {
    // The first seed whose script deals a 4-picture board first.
    for (let seed = 1; seed <= 40; seed++) {
      await page.evaluate(
        ([slots, sd, stage]) => window.__game?.island.startWorkbookScript(slots, sd, stage),
        [Array.from({ length: SIZES.length * 2 }, () => NP_SLOT), seed, 12] as const,
      );
      await expect(page.locator('.english-widget[data-kind="number-pictures"]')).toBeVisible();
      if ((await page.locator('.english-np-picture').count()) === 4) return;
      await page.evaluate(() => window.__game?.island.abort());
    }
    throw new Error('no 4-picture board in seeds 1-40');
  });
  expect((await runState(page))?.skillId).toBe('en-lwb-picture-order');
  const tap = tapper(page, press);
  const checker = new Checker(
    page,
    '.english-np-picture',
    [
      '.english-cue',
      '.english-np-lines',
      '.english-np-pictures',
      '.english-np-check',
      '.english-np-status',
      '.english-gloss__line',
    ],
    64,
    88,
  );

  const order = async (): Promise<number[]> => {
    const expected = await currentAnswer(page);
    if (expected?.kind !== 'number-pictures') throw new Error('no number-pictures answer');
    return [...expected.order];
  };

  let round = 1;
  let fourPictureBoards = 0;
  for (const [width, height] of SIZES) {
    const label = `${width}x${height}`;
    await page.setViewportSize({ width, height });
    if ((await page.locator('.english-np-picture').count()) === 4) fourPictureBoards += 1;
    await checker.check(`${label} asking`);
    for (const index of await order()) await tap(picture(page, index));
    await tap(checkButton(page));
    await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
    await expect(page.locator('.english-gloss')).toBeVisible();
    await checker.check(`${label} solved`);
    if (label === '740x360' || label === '412x839') {
      await page.screenshot({ path: info.outputPath(`number-pictures-${label}-solved.png`) });
    }
    round += 1;
    await nextRound(page, tap, round);

    const right = await order();
    const a = right[0] as number;
    const wrong = [...right.slice(0, -2), right[right.length - 1], right[right.length - 2]];
    for (const index of wrong) await tap(picture(page, index as number));
    await tap(checkButton(page));
    await expect(page.locator('.english-np-picture.wrong')).toHaveCount(2);
    await checker.check(`${label} after-wrong`);
    await tap(picture(page, a));
    await tap(picture(page, a));
    await tap(checkButton(page));
    await expect(feedback(page)).toHaveText('Hết 2 lần thử rồi, bạn xem đáp án đúng nhé.');
    await expect(page.locator('.english-gloss')).toBeVisible();
    await checker.check(`${label} revealed`);
    if (label !== '1194x834') {
      round += 1;
      await nextRound(page, tap, round);
    }
  }
  console.log(`number-pictures no-scroll heights:\n${checker.heights.join('\n')}`);
  expect(fourPictureBoards, 'sizes that started on a 4-picture board').toBeGreaterThan(0);
  expect(checker.failures, 'states that scroll, clip, cover text or shrink a picture').toEqual([]);
  expect(errors).toEqual([]);
});
