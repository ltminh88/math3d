// The light-overflow kinds (spelling, sentence-builder, sentence match,
// true/false) must fit the asking panel without scrolling inside it:
// asking and solved (gloss showing) at the six frames, plus after a
// wrong try at 740x360 where the overflow was measured. The seeded run
// is moved into the real level layer with the look panel's own asking
// classes. Scroll heights alone miss clipped or covered text, so the
// visible lines and boards are also box-checked against the header,
// feedback and footer. Touch floors stay in both directions: tiles
// 44x44 px, match cards 64 px, true/false buttons 80 px; iPad portrait
// keeps regular sizes. Sentence-builder on a phone landscape keeps its
// 44 px slots and cards by wrapping, and scrolls inside the item area
// when the wrapped board is taller than the row, like word-search.
import { type Locator, type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { bootForWorkbook } from './look-wb-number-pictures-helpers';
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

async function measure(
  page: Page,
  cells: string,
  boxes: string[],
  widthCells: string = cells,
): Promise<Measured> {
  return page.evaluate(
    async ([cellSelector, boxSelectors, widthSelector]) => {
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
      const targets = [...run.querySelectorAll(cellSelector)].filter(
        (el) => el.getBoundingClientRect().height > 0,
      );
      const widthTargets = [...run.querySelectorAll(widthSelector)].filter(
        (el) => el.getBoundingClientRect().height > 0,
      );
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
        narrowest: Math.min(...widthTargets.map((el) => el.getBoundingClientRect().width)),
        problems,
        boxes: checked.map(([name, el]) => `${name} ${fmt(el.getBoundingClientRect())}`).join(' '),
      };
    },
    [cells, boxes, widthCells] as const,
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
    private widthCells?: string,
  ) {}

  async check(label: string, mode: 'fit' | 'item-scroll' = 'fit'): Promise<void> {
    const m = await measure(this.page, this.cells, this.boxes, this.widthCells);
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

  /** Phone-landscape sentence-builder: only the item may scroll. The
   * header, feedback, footer and their buttons stay whole on screen and
   * clear of the item box, and scrolling the item to its end shows the
   * last board row (bank, check or gloss) in full. */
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
      const tail = ['.english-gloss', '.english-bank', '.english-sb-check', '.english-sb-status']
        .map((selector) => document.querySelector(selector))
        .filter((el): el is Element => el !== null && el.getBoundingClientRect().height > 0)
        .sort((a, b) => b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom)[0];
      const tailBox = tail?.getBoundingClientRect();
      if (!tailBox || tailBox.bottom > itemBox.bottom + 1 || tailBox.top < itemBox.top - 1) {
        problems.push(`last board row ${tailBox ? fmt(tailBox) : 'missing'} not shown at item end`);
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

async function bootKind(
  page: Page,
  press: Press,
  stage: number,
  slot: {
    skillId:
      | 'en-lwb-spell'
      | 'en-lwb-sentence-builder'
      | 'en-lwb-sentence-match'
      | 'en-lwb-true-false';
    kind: 'order-words' | 'sentence-builder' | 'match-pairs' | 'true-false';
  },
  seed: number,
  rounds: number,
): Promise<void> {
  await bootIntoPanel(page, press, stage, async () => {
    await page.evaluate(
      ([slots, sd, st]) => window.__game?.island.startWorkbookScript(slots, sd, st),
      [Array.from({ length: rounds }, () => slot), seed, stage] as const,
    );
  });
  await expect(page.locator(`.english-widget[data-kind="${slot.kind}"]`)).toBeVisible();
  expect((await runState(page))?.skillId).toBe(slot.skillId);
}

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const bankTile = (page: Page, text: string): Locator =>
  page
    .locator('.english-bank .english-tile')
    .filter({ hasText: new RegExp(`^${escapeRegExp(text)}$`) })
    .first();

test('spelling: asking and solved fit the asking panel at every frame', async ({ page }, info) => {
  test.skip(
    info.project.name !== 'desktop-chromium' && info.project.name !== 'tablet-portrait',
    'resized frames run on desktop and tablet portrait',
  );
  const press = presser(info);
  const tap = tapper(page, press);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await bootKind(page, press, 9, { skillId: 'en-lwb-spell', kind: 'order-words' }, 5, 7);
  const checker = new Checker(
    page,
    '.english-tile',
    [
      '.english-cue',
      '.english-spell__picture',
      '.english-slots',
      '.english-bank',
      '.english-check',
      '.english-gloss__line',
    ],
    44,
    52,
  );
  let round = 1;
  for (const [width, height] of SIZES) {
    const label = `${width}x${height}`;
    await page.setViewportSize({ width, height });
    await checker.check(`${label} asking`);
    const expected = await currentAnswer(page);
    if (expected?.kind !== 'order-words') throw new Error('no spelling answer');
    const word = [...expected.words];
    if (label === '740x360') {
      for (const letter of [...word.slice(1), word[0] as string]) {
        await tap(bankTile(page, letter));
      }
      await tap(page.locator('.english-check'));
      await expect(feedback(page)).toHaveText(
        'Các chữ cái chưa đúng thứ tự. Bạn nghe lại từ rồi xếp lại nhé.',
      );
      await checker.check(`${label} after-wrong`);
      const slots = page.locator('.english-slot .english-tile');
      for (let i = (await slots.count()) - 1; i >= 0; i--) await tap(slots.nth(i));
    }
    for (const letter of word) await tap(bankTile(page, letter));
    await tap(page.locator('.english-check'));
    await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
    await checker.check(`${label} solved`);
    if (label !== '1194x834') {
      round += 1;
      await nextRound(page, tap, round);
    }
  }
  console.log(`spelling no-scroll heights:\n${checker.heights.join('\n')}`);
  expect(checker.failures).toEqual([]);
  expect(errors).toEqual([]);
});

test('sentence-builder: asking and solved fit the asking panel at every frame', async ({
  page,
}, info) => {
  test.skip(
    info.project.name !== 'desktop-chromium' && info.project.name !== 'tablet-portrait',
    'resized frames run on desktop and tablet portrait',
  );
  const press = presser(info);
  const tap = tapper(page, press);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await bootKind(
    page,
    press,
    2,
    { skillId: 'en-lwb-sentence-builder', kind: 'sentence-builder' },
    9,
    7,
  );
  const checker = new Checker(
    page,
    '.english-tile',
    [
      '.english-cue',
      '.english-sb-slots',
      '.english-bank',
      '.english-sb-check',
      '.english-sb-status',
      '.english-gloss__line',
    ],
    44,
    56,
    '.english-tile, .english-sb-slots .english-slot',
  );
  let round = 1;
  for (const [width, height] of SIZES) {
    const label = `${width}x${height}`;
    // Phone landscape: slots and cards keep 44 px by wrapping, and the
    // wrapped board scrolls inside the item when it outgrows the row.
    const mode = height <= 520 && width <= 1000 ? 'item-scroll' : 'fit';
    await page.setViewportSize({ width, height });
    await checker.check(`${label} asking`, mode);
    const expected = await currentAnswer(page);
    if (expected?.kind !== 'sentence-builder') throw new Error('no sentence-builder answer');
    const cards = [...expected.cards];
    if (label === '740x360') {
      const [w0, w1, ...rest] = cards;
      for (const card of [w1, w0, ...rest]) await tap(bankTile(page, card as string));
      await tap(page.locator('.english-sb-check'));
      await expect(feedback(page)).toHaveText(
        'Câu chưa đúng thứ tự. Bạn đọc lại rồi đổi chỗ các thẻ từ nhé.',
      );
      await checker.check(`${label} after-wrong`, mode);
      const slots = page.locator('.english-sb-slots .english-tile');
      for (let i = (await slots.count()) - 1; i >= 0; i--) await tap(slots.nth(i));
    }
    for (const card of cards) await tap(bankTile(page, card));
    await checker.check(`${label} built`, mode);
    await tap(page.locator('.english-sb-check'));
    await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
    await checker.check(`${label} solved`, mode);
    if (label !== '1194x834') {
      round += 1;
      await nextRound(page, tap, round);
    }
  }
  console.log(`sentence-builder no-scroll heights:\n${checker.heights.join('\n')}`);
  expect(checker.failures).toEqual([]);
  expect(errors).toEqual([]);
});

test('sentence match: asking and solved fit the asking panel at every frame', async ({
  page,
}, info) => {
  test.skip(
    info.project.name !== 'desktop-chromium' && info.project.name !== 'tablet-portrait',
    'resized frames run on desktop and tablet portrait',
  );
  const press = presser(info);
  const tap = tapper(page, press);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await bootKind(page, press, 12, { skillId: 'en-lwb-sentence-match', kind: 'match-pairs' }, 3, 7);
  const checker = new Checker(
    page,
    '.english-pair-word, .english-pair-picture',
    ['.english-cue', '.english-pair-columns', '.english-gloss__line'],
    64,
    64,
  );
  const match = async (sentence: string, pictureOf: string) => {
    await tap(page.locator('.english-pair-word').filter({ hasText: sentence }));
    await tap(page.locator(`.english-pair-picture[aria-label="${pictureOf}"]`));
  };
  let round = 1;
  for (const [width, height] of SIZES) {
    const label = `${width}x${height}`;
    await page.setViewportSize({ width, height });
    await checker.check(`${label} asking`);
    const expected = await currentAnswer(page);
    if (expected?.kind !== 'match-pairs') throw new Error('no sentence-match answer');
    const pairs = [...expected.pairs];
    if (label === '740x360') {
      const [a, b] = pairs;
      if (!a || !b) throw new Error('a sentence board has at least two pairs');
      await match(a.word, b.word);
      await expect(feedback(page)).toHaveText('Cặp này chưa đúng. Bạn thử nối lại nhé.');
      await checker.check(`${label} after-wrong`);
    }
    for (const pair of pairs) await match(pair.word, pair.word);
    await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
    await checker.check(`${label} solved`);
    if (label !== '1194x834') {
      round += 1;
      await nextRound(page, tap, round);
    }
  }
  console.log(`sentence match no-scroll heights:\n${checker.heights.join('\n')}`);
  expect(checker.failures).toEqual([]);
  expect(errors).toEqual([]);
});

test('true/false: asking and solved fit the asking panel at every frame', async ({
  page,
}, info) => {
  test.skip(
    info.project.name !== 'desktop-chromium' && info.project.name !== 'tablet-portrait',
    'resized frames run on desktop and tablet portrait',
  );
  const press = presser(info);
  const tap = tapper(page, press);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await bootKind(page, press, 1, { skillId: 'en-lwb-true-false', kind: 'true-false' }, 11, 7);
  const checker = new Checker(
    page,
    '.english-tf-choice',
    [
      '.english-cue',
      '.english-tf-pictures',
      '.english-tf-sentence',
      '.english-tf-buttons',
      '.english-gloss__line',
    ],
    80,
    80,
  );
  let round = 1;
  for (const [width, height] of SIZES) {
    const label = `${width}x${height}`;
    await page.setViewportSize({ width, height });
    await checker.check(`${label} asking`);
    const expected = await currentAnswer(page);
    if (expected?.kind !== 'true-false') throw new Error('no true-false answer');
    if (label === '740x360') {
      await tap(page.locator(`.english-tf-choice[data-tf="${!expected.value}"]`));
      await expect(feedback(page)).toHaveText(
        'Chưa đúng rồi. Bạn nhìn kĩ hình, đọc lại câu rồi thử lại nhé.',
      );
      await checker.check(`${label} after-wrong`);
    }
    await tap(page.locator(`.english-tf-choice[data-tf="${expected.value}"]`));
    await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
    await checker.check(`${label} solved`);
    if (label !== '1194x834') {
      round += 1;
      await nextRound(page, tap, round);
    }
  }
  console.log(`true/false no-scroll heights:\n${checker.heights.join('\n')}`);
  expect(checker.failures).toEqual([]);
  expect(errors).toEqual([]);
});
