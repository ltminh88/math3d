// Color-by-text must fit the asking panel without scrolling inside it, in every
// state: asking, after a wrong check (the same-pick status line is
// showing), after both hints, solved (gloss lines showing) and revealed.
// The seeded run is moved into the real level layer with the look panel's
// own asking classes (the level is entered first so its stylesheet is
// loaded and its layer is the frame a child sees), because the full-screen
// test frame is taller than the panel a phone actually gives the board.
// Measured on the phone and the tablet in portrait and landscape, on the
// desktop, plus 360x740, 844x390 and 915x412 steps (the phone turned
// sideways is the installed layout). Scroll heights alone miss clipped or
// covered text, so every visible line and button is also box-checked:
// inside the run's visible box and clear of the header, the feedback line
// and the footer. The compact board is only for low, narrow frames: on the
// tablet in either orientation the regular cell size must come back.
import { type Locator, type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { bootForWorkbook } from './look-wb-number-pictures-helpers';
import { currentAnswer, feedback, nextRound, runState } from './look-wb-variants-helpers';
import { type Press, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const STAGE = 2;
const SLOT = { skillId: 'en-lwb-color-by-text', kind: 'color-by-text' } as const;

const swatch = (page: Page, index: number): Locator =>
  page.locator(`.english-cbt-swatch[data-color-index="${index}"]`);
const object = (page: Page, index: number): Locator =>
  page.locator(`.english-cbt-object[data-object-index="${index}"]`);
const check = (page: Page): Locator => page.locator('.english-cbt-check');

async function answer(page: Page): Promise<{ color: number; object: number }> {
  const expected = await currentAnswer(page);
  if (expected?.kind !== 'color-by-text') throw new Error('no color-by-text answer');
  return { color: expected.color, object: expected.object };
}

async function paintPair(
  page: Page,
  press: Press,
  pair: { color: number; object: number },
): Promise<void> {
  await press(swatch(page, pair.color));
  await press(object(page, pair.object));
}

interface Measured {
  scroll: number;
  client: number;
  panelScroll: number;
  panelClient: number;
  smallest: number;
  problems: string[];
}

async function measure(page: Page): Promise<Measured> {
  return page.evaluate(async () => {
    await document.fonts.ready;
    const run = document.querySelector('.english-run');
    const panel = document.getElementById('english-test-run');
    if (!run || !panel) throw new Error('run or panel missing');
    const targets = [...run.querySelectorAll('.english-cbt-swatch, .english-cbt-object')].map(
      (el) => el.getBoundingClientRect().height,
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
    // The fixed rows a line of text must never slide under.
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
    const add = (name: string, selector: string) => {
      run.querySelectorAll(selector).forEach((el, i) => {
        if (visible(el)) checked.push([`${name}${i > 0 ? ` ${i + 1}` : ''}`, el]);
      });
    };
    add('cue', '.english-cue');
    add('sentence', '.english-cbt-sentence');
    add('gloss line', '.english-gloss__line');
    add('status', '.english-cbt-status');
    add('check button', '.english-cbt-check');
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
    // The gloss grid takes no " · " separators (those belong to the
    // one-line gloss other kinds use in phone landscape).
    run.querySelectorAll('.english-gloss__line').forEach((el, i) => {
      if (!visible(el)) return;
      const before = getComputedStyle(el, '::before').content;
      if (before !== 'none' && before !== 'normal' && before !== '""') {
        problems.push(`gloss line ${i + 1} has separator ${before}`);
      }
    });
    return {
      scroll: run.scrollHeight,
      client: run.clientHeight,
      panelScroll: panel.scrollHeight,
      panelClient: panel.clientHeight,
      smallest: Math.min(...targets),
      problems,
    };
  });
}

test('color-by-text: every state fits the asking panel without inner scrolling', async ({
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
  await bootForWorkbook(page, press, STAGE);
  // The look-wb level's stylesheet loads with the level; its layer is the
  // frame the panel really sits in.
  expect(await page.evaluate(() => window.__game?.enterLevel('look'))).toBe('entered');
  await expect(page.locator('.look-panel')).toBeVisible();
  await page.evaluate(
    ([slots, seed, stage]) => window.__game?.island.startWorkbookScript(slots, seed, stage),
    [[SLOT, SLOT, SLOT, SLOT, SLOT, SLOT, SLOT, SLOT, SLOT, SLOT, SLOT, SLOT], 9, STAGE] as const,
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
  await expect(page.locator('.english-widget[data-kind="color-by-text"]')).toBeVisible();
  expect((await runState(page))?.skillId).toBe('en-lwb-color-by-text');

  const failures: string[] = [];
  const heights: string[] = [];
  // Regular size is owed on the tablet in either orientation at its own
  // viewport; the resized steps below are phone/desktop frames.
  const regularOwed =
    info.project.name === 'tablet-portrait' || info.project.name === 'tablet-landscape';
  const checkState = async (label: string, ownViewport: boolean) => {
    const m = await measure(page);
    heights.push(
      `${label}: run ${m.scroll}/${m.client}, panel ${m.panelScroll}/${m.panelClient}, ` +
        `smallest cell ${Math.round(m.smallest)}px`,
    );
    if (m.scroll > m.client + 1) {
      failures.push(`${label}: run scrollHeight ${m.scroll} > clientHeight ${m.client}`);
    }
    if (m.panelScroll > m.panelClient + 1) {
      failures.push(
        `${label}: panel scrollHeight ${m.panelScroll} > clientHeight ${m.panelClient}`,
      );
    }
    if (m.smallest < 64)
      failures.push(`${label}: smallest cell ${Math.round(m.smallest)}px < 64px`);
    if (regularOwed && ownViewport && m.smallest < 88) {
      failures.push(`${label}: smallest cell ${Math.round(m.smallest)}px < regular 88px`);
    }
    for (const problem of m.problems) failures.push(`${label}: ${problem}`);
  };

  // Three rounds cover the five states; returns the next round number.
  const runStates = async (label: string, round: number, ownViewport: boolean, last = false) => {
    await checkState(`${label} asking`, ownViewport);
    const first = await answer(page);
    await paintPair(page, press, { color: (first.color + 1) % 3, object: first.object });
    await press(check(page));
    await expect(feedback(page)).toHaveText('Chưa đúng rồi. Bạn nghe lại câu rồi thử tô lại nhé.');
    await expect(page.locator('.english-cbt-status')).toBeVisible();
    await checkState(`${label} after-wrong`, ownViewport);
    await press(swatch(page, first.color));
    await press(check(page));
    await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
    await expect(page.locator('.english-gloss')).toBeVisible();
    await checkState(`${label} solved`, ownViewport);
    if (label === '844x390') {
      await page.screenshot({ path: info.outputPath('color-by-text-phone-landscape-solved.png') });
    }
    await nextRound(page, press, round + 1);

    await press(page.locator('.english-hint'));
    await press(page.locator('.english-hint'));
    await expect(
      page.locator('.english-cbt-object.hinted, .english-cbt-swatch.hinted'),
    ).toHaveCount(2);
    await checkState(`${label} after-2-hints`, ownViewport);
    const second = await answer(page);
    await paintPair(page, press, second);
    await press(check(page));
    await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
    await nextRound(page, press, round + 2);

    const third = await answer(page);
    await paintPair(page, press, { color: third.color, object: (third.object + 1) % 3 });
    await press(check(page));
    await press(object(page, (third.object + 2) % 3));
    await press(check(page));
    await expect(feedback(page)).toHaveText('Hết 2 lần thử rồi, bạn xem đáp án đúng nhé.');
    await expect(page.locator('.english-gloss')).toBeVisible();
    await checkState(`${label} revealed`, ownViewport);
    if (label === '844x390') {
      await page.screenshot({
        path: info.outputPath('color-by-text-phone-landscape-revealed.png'),
      });
    }
    if (!last) await nextRound(page, press, round + 3);
    return round + 3;
  };

  const size = `${page.viewportSize()?.width}x${page.viewportSize()?.height}`;
  let round = await runStates(size, 1, true);
  // The narrow phone, then the phone turned sideways (the installed
  // layout) at two common sizes.
  const steps = [
    [360, 740],
    [844, 390],
    [915, 412],
  ] as const;
  for (const [index, [width, height]] of steps.entries()) {
    await page.setViewportSize({ width, height });
    round = await runStates(`${width}x${height}`, round, false, index === steps.length - 1);
  }

  console.log(`color-by-text no-scroll heights:\n${heights.join('\n')}`);
  expect(failures, 'states that scroll, clip, cover text or shrink a cell').toEqual([]);
  expect(errors).toEqual([]);
});
