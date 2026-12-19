// Read-and-answer and picture fill must fit the asking panel without
// scrolling inside it, in every state: asking, after a wrong tap, solved
// (the Vietnamese gloss showing) and revealed. The seeded run is moved
// into the real level layer with the look panel's own asking classes (the
// level is entered first so its stylesheet is loaded and its layer is the
// frame a child sees), because the full-screen test frame is taller than
// the panel a phone actually gives the card. Measured at 412x839, 360x740,
// 844x390, 740x360 and on the tablet in portrait (834x1194) and landscape
// (1194x834); the tablet keeps the regular sizes, so compact styling must
// not reach it. Cases: the longest reading text (stage 15), the readings
// of the extra-book stages 28 and 33 (workbook stages 9 and 11), workbook
// picture fill (stage 3), extra-book stage 28 picture fill (stage 9) and
// stage 33 plain fill (stage 11). Scroll heights alone miss clipped or
// covered text, so every visible line and button is also box-checked:
// inside the run's visible box and clear of the header, the feedback line
// and the footer. Choice cells and the prompt picture stay at least 64 px,
// every other button at least 44 px.
import { type Locator, type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { bootForWorkbook } from './look-wb-number-pictures-helpers';
import { currentAnswer, feedback, nextRound } from './look-wb-variants-helpers';
import { presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const READ = { skillId: 'en-look-read-answer', kind: 'read-and-answer' } as const;
const SIZES = [
  [412, 839],
  [360, 740],
  [844, 390],
  [740, 360],
  [834, 1194],
  [1194, 834],
] as const;
/** The two tightest frames also run the wrong and revealed states. */
const TIGHT = new Set(['360x740', '740x360']);

interface Case {
  name: string;
  slot: { skillId: string; kind: string; pictureFill?: boolean };
  stage: number;
  seed: number;
  shot?: string;
}

const CASES: Case[] = [
  { name: 'read longest', slot: READ, stage: 15, seed: 1, shot: 'read-longest' },
  { name: 'read extra 28', slot: READ, stage: 9, seed: 1 },
  { name: 'read extra 33', slot: READ, stage: 11, seed: 7 },
  {
    name: 'workbook picture fill',
    slot: { skillId: 'en-look-u2-pattern', kind: 'fill-pattern', pictureFill: true },
    stage: 3,
    seed: 7,
  },
  {
    name: 'extra 28 picture fill',
    slot: { skillId: 'en-look-u6-pattern', kind: 'fill-pattern', pictureFill: true },
    stage: 9,
    seed: 7,
    shot: 'picture-fill-extra-28',
  },
  {
    name: 'extra 33 fill',
    slot: { skillId: 'en-look-u7-pattern', kind: 'fill-pattern' },
    stage: 11,
    seed: 7,
  },
];

interface Measured {
  runOver: number;
  panelOver: number;
  itemOver: number;
  sideways: number;
  itemSideways: number;
  smallestCell: number;
  picture: number;
  smallestButton: number;
  cueFont: number;
  textFont: number;
  problems: string[];
}

async function measure(page: Page): Promise<Measured> {
  return page.evaluate(async () => {
    await document.fonts.ready;
    // A tapped button is still sliding back from its pressed offset (every
    // button has a 0.15 s transform transition): a box read meanwhile sits
    // on fractional pixels. Wait for finite animations to end first.
    await Promise.all(
      document
        .getAnimations()
        .filter((a) => Number.isFinite(Number(a.effect?.getComputedTiming().endTime)))
        .map((a) => a.finished.catch(() => undefined)),
    );
    const run = document.querySelector('.english-run');
    const panel = document.getElementById('english-test-run');
    const item = run?.querySelector('.english-run__item');
    if (!run || !panel || !item) throw new Error('run, panel or item missing');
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
    const problems: string[] = [];
    const checked: [string, Element][] = [];
    const add = (name: string, selector: string) => {
      run.querySelectorAll(selector).forEach((el, i) => {
        if (visible(el)) checked.push([`${name}${i > 0 ? ` ${i + 1}` : ''}`, el]);
      });
    };
    add('cue', '.english-cue');
    add('read line', '.english-read-line');
    add('question', '.english-question');
    add('prompt', '.english-prompt');
    add('choice', '.english-choice');
    add('gloss', '.english-gloss');
    add('listen button', '.english-listen');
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
    const cells = [...run.querySelectorAll('.english-choice')].filter(visible);
    const buttons = [...run.querySelectorAll('button')].filter(visible);
    const picture = run.querySelector('.english-fill__picture');
    const cue = run.querySelector('.english-cue');
    const text = run.querySelector(
      '.english-read-line, .english-prompt:not(.english-fill__picture)',
    );
    const fontOf = (el: Element | null) =>
      el ? Number.parseFloat(getComputedStyle(el).fontSize) : 0;
    return {
      runOver: run.scrollHeight - run.clientHeight,
      panelOver: panel.scrollHeight - panel.clientHeight,
      itemOver: item.scrollHeight - item.clientHeight,
      sideways: run.scrollWidth - run.clientWidth,
      itemSideways: item.scrollWidth - item.clientWidth,
      smallestCell: Math.min(...cells.map((el) => el.getBoundingClientRect().height)),
      picture: picture && visible(picture) ? picture.getBoundingClientRect().height : 0,
      smallestButton: Math.min(...buttons.map((el) => el.getBoundingClientRect().height)),
      cueFont: fontOf(cue),
      textFont: fontOf(text),
      problems,
    };
  });
}

test('read-and-answer and picture fill fit the asking panel without inner scrolling', async ({
  page,
}, info) => {
  test.skip(
    info.project.name !== 'mobile-pixel' &&
      info.project.name !== 'tablet-portrait' &&
      info.project.name !== 'tablet-landscape' &&
      info.project.name !== 'desktop-chromium',
    'phone, tablet and desktop only',
  );
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await bootForWorkbook(page, press, 15);
  // The look level's stylesheet loads with the level; its layer is the
  // frame the panel really sits in.
  expect(await page.evaluate(() => window.__game?.enterLevel('look'))).toBe('entered');
  await expect(page.locator('.look-panel')).toBeVisible();

  const start = async (c: Case, rounds: number) => {
    await page.evaluate(
      ([slots, seed, stage]) =>
        window.__game?.island.startWorkbookScript(slots as never, seed as number, stage as number),
      [Array.from({ length: rounds }, () => c.slot), c.seed, c.stage] as const,
    );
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
    await expect(page.locator(`.english-widget[data-kind="${c.slot.kind}"]`)).toBeVisible();
  };

  const failures: string[] = [];
  const heights: string[] = [];
  const checkState = async (label: string, tablet: boolean) => {
    const m = await measure(page);
    heights.push(
      `${label}: over run ${m.runOver}, panel ${m.panelOver}, item ${m.itemOver}, ` +
        `sideways ${m.sideways}/${m.itemSideways}, cell ${Math.round(m.smallestCell)}px, ` +
        `picture ${Math.round(m.picture)}px, button ${Math.round(m.smallestButton)}px, ` +
        `cue ${m.cueFont}px, text ${m.textFont}px`,
    );
    if (m.runOver > 1) failures.push(`${label}: run overflows ${m.runOver}px`);
    if (m.panelOver > 1) failures.push(`${label}: panel overflows ${m.panelOver}px`);
    if (m.itemOver > 1) failures.push(`${label}: item overflows ${m.itemOver}px`);
    if (m.sideways > 1) failures.push(`${label}: run scrolls sideways ${m.sideways}px`);
    if (m.itemSideways > 1) failures.push(`${label}: item scrolls sideways ${m.itemSideways}px`);
    // Compact frames keep 64 px cells; the tablet keeps its regular cell.
    const cellFloor = tablet ? 52 : 64;
    if (m.smallestCell < cellFloor) {
      failures.push(`${label}: smallest choice ${Math.round(m.smallestCell)}px < ${cellFloor}px`);
    }
    if (m.picture > 0 && m.picture < 64) {
      failures.push(`${label}: picture ${Math.round(m.picture)}px < 64px`);
    }
    if (m.smallestButton < 44) {
      failures.push(`${label}: smallest button ${Math.round(m.smallestButton)}px < 44px`);
    }
    // The tablet keeps the regular sizes: compact styling is only for low
    // frames, and shrinking there only makes it worse.
    if (tablet && m.cueFont < 16) failures.push(`${label}: cue shrank to ${m.cueFont}px`);
    if (tablet && m.textFont < 20) failures.push(`${label}: text shrank to ${m.textFont}px`);
    for (const problem of m.problems) failures.push(`${label}: ${problem}`);
  };

  const answerIndex = async (): Promise<number> => {
    const expected = await currentAnswer(page);
    if (expected?.kind !== 'read-and-answer' && expected?.kind !== 'fill-pattern') {
      throw new Error('no choice answer');
    }
    return expected.index;
  };
  const option = (index: number): Locator =>
    page.locator(`.english-choice[data-choice-index="${index}"]`);
  const wrongIndex = async (): Promise<number> => {
    const right = await answerIndex();
    const count = await page.locator('.english-choice').count();
    return (right + 1) % count;
  };

  for (const c of CASES) {
    // One solved round per size, plus a revealed round at each tight size.
    await start(c, SIZES.length + TIGHT.size);
    let round = 1;
    for (const [sizeIndex, [width, height]] of SIZES.entries()) {
      const size = `${width}x${height}`;
      const tablet = width >= 834 && height >= 834;
      await page.setViewportSize({ width, height });
      await checkState(`${c.name} ${size} asking`, tablet);
      if (TIGHT.has(size)) {
        await press(option(await wrongIndex()));
        await expect(feedback(page)).not.toHaveText('');
        await checkState(`${c.name} ${size} after-wrong`, tablet);
      }
      await press(option(await answerIndex()));
      await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
      await expect(page.locator('.english-gloss')).toBeVisible();
      await checkState(`${c.name} ${size} solved`, tablet);
      if (c.shot && size === '740x360') {
        await page.screenshot({ path: info.outputPath(`${c.shot}-740x360-solved.png`) });
      }
      if (c.shot && size === '360x740') {
        await page.screenshot({ path: info.outputPath(`${c.shot}-360x740-solved.png`) });
      }
      if (sizeIndex === SIZES.length - 1) break;
      await nextRound(page, press, round + 1);
      round += 1;
      if (TIGHT.has(size)) {
        const right = await answerIndex();
        const count = await page.locator('.english-choice').count();
        await press(option((right + 1) % count));
        if (count >= 3) {
          await press(option((right + 2) % count));
          await press(option((right + 1) % count));
          await expect(feedback(page)).toHaveText('Hết 3 lần thử rồi, bạn xem đáp án đúng nhé.');
        } else {
          // Two choices leave nothing to reveal: the second tap is the answer.
          await press(option(right));
          await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
        }
        await expect(page.locator('.english-gloss')).toBeVisible();
        await checkState(`${c.name} ${size} revealed`, tablet);
        await nextRound(page, press, round + 1);
        round += 1;
      }
    }
  }

  console.log(`read/picture-fill no-scroll heights:\n${heights.join('\n')}`);
  expect(failures, 'states that scroll, clip, cover text or shrink a cell').toEqual([]);
  expect(errors).toEqual([]);
});
