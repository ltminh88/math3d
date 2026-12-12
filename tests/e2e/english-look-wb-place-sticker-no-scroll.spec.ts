// Place-sticker must fit the asking panel without scrolling inside it, in
// every state: asking, after a wrong check (the same-placing status line is
// showing), after both hints, solved (gloss lines showing) and revealed.
// The seeded run is moved into the real level layer with the look panel's
// own asking classes (the level is entered first so its stylesheet is
// loaded and its layer is the frame a child sees), because the full-screen
// test frame is taller than the panel a phone actually gives the board.
// Measured on the phone and the tablet in portrait and landscape, on the
// desktop, plus 360x740, 667x375, 740x360, 844x390 and 915x412 steps (the
// phone turned sideways is the installed layout, and the narrowest of
// those frames squeezes the two-column board hardest). Scroll heights
// alone miss clipped or covered text, so every visible line and button
// is also box-checked: inside the run's visible box and clear of the
// header, the feedback line and the footer; and nothing may scroll
// sideways either. The compact board is only for low, narrow frames: on
// the tablet in either orientation the regular cell size must come back.
import { type Locator, type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { bootForWorkbook } from './look-wb-number-pictures-helpers';
import { currentAnswer, feedback, nextRound, runState } from './look-wb-variants-helpers';
import { type Press, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
// Eighteen rounds (six sizes, three rounds each) on a software renderer.
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const STAGE = 2;
const SLOT = { skillId: 'en-lwb-place-sticker', kind: 'place-sticker' } as const;
const sticker = (page: Page, index: number): Locator =>
  page.locator(`.english-ps-sticker[data-sticker-index="${index}"]`);
const place = (page: Page, index: number): Locator =>
  page.locator(`.english-ps-place[data-place-index="${index}"]`);
const check = (page: Page): Locator => page.locator('.english-ps-check');

async function answer(page: Page): Promise<{ sticker: number; place: number }> {
  const expected = await currentAnswer(page);
  if (expected?.kind !== 'place-sticker') throw new Error('no place-sticker answer');
  return { sticker: expected.sticker, place: expected.place };
}

async function placePair(
  page: Page,
  press: Press,
  pair: { sticker: number; place: number },
): Promise<void> {
  await press(sticker(page, pair.sticker));
  await press(place(page, pair.place));
}

interface Measured {
  scroll: number;
  client: number;
  panelScroll: number;
  panelClient: number;
  sideways: number;
  itemSideways: number;
  smallest: number;
  problems: string[];
}

/** Sideways overflow of the run and its item while the hint pulse is held at its widest. */
async function sidewaysAtPulsePeak(page: Page): Promise<number> {
  return page.evaluate(() => {
    const run = document.querySelector('.english-run');
    const item = run?.querySelector('.english-run__item');
    const cell = run?.querySelector<HTMLElement>(
      '.english-ps-sticker.pulse, .english-ps-place.pulse',
    );
    if (!run || !item || !cell) throw new Error('run, item or pulsing cell missing');
    const running = () => cell.getAnimations().find((a) => a instanceof CSSAnimation);
    if (!running()) {
      // The pulse already ended on a slow run: start it again the way the board does.
      cell.classList.remove('pulse');
      void cell.offsetWidth;
      cell.classList.add('pulse');
    }
    const pulse = running();
    if (!pulse) throw new Error('the hinted cell has no pulse animation');
    pulse.pause();
    pulse.currentTime = Number(pulse.effect?.getComputedTiming().duration) / 2;
    const spill = Math.max(run.scrollWidth - run.clientWidth, item.scrollWidth - item.clientWidth);
    pulse.play();
    return spill;
  });
}

async function measure(page: Page): Promise<Measured> {
  return page.evaluate(async () => {
    await document.fonts.ready;
    // A tapped cell is still sliding back from its pressed offset (every button has a 0.15 s
    // transform transition) and a hinted cell pulses: a box read meanwhile sits on fractional
    // pixels, so a 64 px cell can read a hair under 64. Wait for finite animations to end first.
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
    const targets = [...run.querySelectorAll('.english-ps-sticker, .english-ps-place')].map(
      (el) => el.getBoundingClientRect().height,
    );
    const problems: string[] = [];
    const runBox = run.getBoundingClientRect();
    const visible = (el: Element): boolean => {
      const style = getComputedStyle(el);
      const box = el.getBoundingClientRect();
      return style.display !== 'none' && style.visibility !== 'hidden' && box.height > 0;
    };
    const boxOf = (el: Element) => el.getBoundingClientRect();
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
    add('command', '.english-ps-command');
    add('gloss line', '.english-gloss__line');
    add('status', '.english-ps-status');
    add('check button', '.english-ps-check');
    add('listen button', '.english-listen');
    for (const [name, el] of checked) {
      const box = boxOf(el);
      if (
        box.top < runBox.top - 1 ||
        box.bottom > runBox.bottom + 1 ||
        box.left < runBox.left - 1 ||
        box.right > runBox.right + 1
      ) {
        problems.push(`${name} ${fmt(box)} outside run ${fmt(runBox)}`);
      }
      for (const [fixedName, fixedEl] of fixed) {
        const other = boxOf(fixedEl);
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
      sideways: run.scrollWidth - run.clientWidth,
      itemSideways: item.scrollWidth - item.clientWidth,
      smallest: Math.min(...targets),
      problems,
    };
  });
}

test('place-sticker: every state fits the asking panel without inner scrolling', async ({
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
    [Array.from({ length: 18 }, () => SLOT), 9, STAGE] as const,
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
  await expect(page.locator('.english-widget[data-kind="place-sticker"]')).toBeVisible();
  expect((await runState(page))?.skillId).toBe('en-lwb-place-sticker');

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
        `sideways run ${m.sideways}, item ${m.itemSideways}, ` +
        `smallest cell ${Math.round(m.smallest)}px`,
    );
    if (m.scroll > m.client + 1) {
      failures.push(`${label}: run scrollHeight ${m.scroll} > clientHeight ${m.client}`);
    }
    if (m.sideways > 1) failures.push(`${label}: run scrolls sideways ${m.sideways}`);
    if (m.itemSideways > 1) {
      failures.push(`${label}: english-run__item scrolls sideways ${m.itemSideways}`);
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
    await placePair(page, press, { sticker: (first.sticker + 1) % 3, place: first.place });
    await press(check(page));
    await expect(feedback(page)).toHaveText('Chưa đúng rồi. Bạn nghe lại câu rồi thử đặt lại nhé.');
    await expect(page.locator('.english-ps-status')).toBeVisible();
    await checkState(`${label} after-wrong`, ownViewport);
    if (info.project.name === 'tablet-portrait' && ownViewport) {
      await page.screenshot({ path: info.outputPath('place-sticker-ipad-wrong.png') });
    }
    await press(sticker(page, first.sticker));
    await press(check(page));
    await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
    await expect(page.locator('.english-gloss')).toBeVisible();
    await checkState(`${label} solved`, ownViewport);
    if (info.project.name === 'tablet-portrait' && ownViewport) {
      await page.screenshot({ path: info.outputPath('place-sticker-ipad-solved.png') });
    }
    if (label === '844x390') {
      await page.screenshot({ path: info.outputPath('place-sticker-phone-landscape-solved.png') });
    }
    await nextRound(page, press, round + 1);

    await press(page.locator('.english-hint'));
    await press(page.locator('.english-hint'));
    await expect(page.locator('.english-ps-place.hinted, .english-ps-sticker.hinted')).toHaveCount(
      2,
    );
    const spill = await sidewaysAtPulsePeak(page);
    if (spill > 1) failures.push(`${label} hint pulse: ${spill}px sideways at its widest`);
    await checkState(`${label} after-2-hints`, ownViewport);
    const second = await answer(page);
    await placePair(page, press, second);
    await press(check(page));
    await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
    await nextRound(page, press, round + 2);

    const third = await answer(page);
    await placePair(page, press, { sticker: third.sticker, place: (third.place + 1) % 3 });
    await press(check(page));
    await press(place(page, (third.place + 2) % 3));
    await press(check(page));
    await expect(feedback(page)).toHaveText('Hết 2 lần thử rồi, bạn xem đáp án đúng nhé.');
    await expect(page.locator('.english-gloss')).toBeVisible();
    await checkState(`${label} revealed`, ownViewport);
    if (label === '844x390') {
      await page.screenshot({
        path: info.outputPath('place-sticker-phone-landscape-revealed.png'),
      });
    }
    if (!last) await nextRound(page, press, round + 3);
    return round + 3;
  };

  const size = `${page.viewportSize()?.width}x${page.viewportSize()?.height}`;
  let round = await runStates(size, 1, true);
  // The narrow phone, then the phone turned sideways (the installed
  // layout) from its narrowest common size up.
  const steps = [
    [360, 740],
    [667, 375],
    [740, 360],
    [844, 390],
    [915, 412],
  ] as const;
  for (const [index, [width, height]] of steps.entries()) {
    await page.setViewportSize({ width, height });
    round = await runStates(`${width}x${height}`, round, false, index === steps.length - 1);
  }

  console.log(`place-sticker no-scroll heights:\n${heights.join('\n')}`);
  expect(failures, 'states that scroll, clip, cover text or shrink a cell').toEqual([]);
  expect(errors).toEqual([]);
});
