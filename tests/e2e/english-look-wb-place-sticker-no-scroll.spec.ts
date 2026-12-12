// Place-sticker must fit the asking panel without scrolling inside it, in
// every state: asking, after a wrong check (the same-placing status line is
// showing), after both hints, solved (gloss lines showing) and revealed.
// The seeded run is moved into the real level layer with the look panel's
// own asking classes (the level is entered first so its stylesheet is
// loaded and its layer is the frame a child sees), because the full-screen
// test frame is taller than the panel a phone actually gives the board.
// Measured on the phone and the tablet in portrait and landscape, plus a
// 360x740 step. The compact board is only for low frames: on the tall tablet
// in portrait the regular cell size must come back.
import { type Locator, type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { bootForWorkbook } from './look-wb-number-pictures-helpers';
import { currentAnswer, feedback, nextRound, runState } from './look-wb-variants-helpers';
import { type Press, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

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
  smallest: number;
}

async function measure(page: Page): Promise<Measured> {
  return page.evaluate(async () => {
    await document.fonts.ready;
    const run = document.querySelector('.english-run');
    const panel = document.getElementById('english-test-run');
    if (!run || !panel) throw new Error('run or panel missing');
    const targets = [...run.querySelectorAll('.english-ps-sticker, .english-ps-place')].map(
      (el) => el.getBoundingClientRect().height,
    );
    return {
      scroll: run.scrollHeight,
      client: run.clientHeight,
      panelScroll: panel.scrollHeight,
      panelClient: panel.clientHeight,
      smallest: Math.min(...targets),
    };
  });
}

test('place-sticker: every state fits the asking panel without inner scrolling', async ({
  page,
}, info) => {
  test.skip(
    info.project.name !== 'mobile-pixel' &&
      info.project.name !== 'tablet-portrait' &&
      info.project.name !== 'tablet-landscape',
    'phone and tablet only',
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
    [[SLOT, SLOT, SLOT, SLOT, SLOT, SLOT], 9, STAGE] as const,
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
  const checkState = async (label: string) => {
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
    // A tall frame keeps the regular board: sticker cells are at least 88px.
    if (
      info.project.name === 'tablet-portrait' &&
      !label.startsWith('360x740') &&
      m.smallest < 88
    ) {
      failures.push(`${label}: smallest cell ${Math.round(m.smallest)}px < regular 88px`);
    }
  };

  const size = `${page.viewportSize()?.width}x${page.viewportSize()?.height}`;
  // Round 1: asking, wrong check (status line), solved (gloss).
  await checkState(`${size} asking`);
  const first = await answer(page);
  await placePair(page, press, { sticker: (first.sticker + 1) % 3, place: first.place });
  await press(check(page));
  await expect(feedback(page)).toHaveText('Chưa đúng rồi. Bạn nghe lại câu rồi thử đặt lại nhé.');
  await expect(page.locator('.english-ps-status')).toBeVisible();
  await checkState(`${size} after-wrong`);
  if (info.project.name === 'tablet-portrait') {
    await page.screenshot({ path: info.outputPath('place-sticker-ipad-wrong.png') });
  }
  await press(sticker(page, first.sticker));
  await press(check(page));
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
  await expect(page.locator('.english-gloss')).toBeVisible();
  await checkState(`${size} solved`);
  if (info.project.name === 'tablet-portrait') {
    await page.screenshot({ path: info.outputPath('place-sticker-ipad-solved.png') });
  }
  await nextRound(page, press, 2);

  // Round 2: both hints, then solved.
  await press(page.locator('.english-hint'));
  await press(page.locator('.english-hint'));
  await checkState(`${size} after-2-hints`);
  const second = await answer(page);
  await placePair(page, press, second);
  await press(check(page));
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
  await nextRound(page, press, 3);

  // Round 3: two wrong placings reveal the answer (gloss showing).
  const third = await answer(page);
  await placePair(page, press, { sticker: third.sticker, place: (third.place + 1) % 3 });
  await press(check(page));
  await press(place(page, (third.place + 2) % 3));
  await press(check(page));
  await expect(feedback(page)).toHaveText('Hết 2 lần thử rồi, bạn xem đáp án đúng nhé.');
  await expect(page.locator('.english-gloss')).toBeVisible();
  await checkState(`${size} revealed`);
  await nextRound(page, press, 4);

  // The same states at 360x740, the narrow phone step.
  await page.setViewportSize({ width: 360, height: 740 });
  await checkState('360x740 asking');
  const fourth = await answer(page);
  await placePair(page, press, { sticker: (fourth.sticker + 1) % 3, place: fourth.place });
  await press(check(page));
  await expect(page.locator('.english-ps-status')).toBeVisible();
  await checkState('360x740 after-wrong');
  await press(sticker(page, fourth.sticker));
  await press(check(page));
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
  await checkState('360x740 solved');
  await nextRound(page, press, 5);

  await press(page.locator('.english-hint'));
  await press(page.locator('.english-hint'));
  await checkState('360x740 after-2-hints');
  const fifth = await answer(page);
  await placePair(page, press, { sticker: fifth.sticker, place: (fifth.place + 1) % 3 });
  await press(check(page));
  await press(place(page, (fifth.place + 2) % 3));
  await press(check(page));
  await expect(feedback(page)).toHaveText('Hết 2 lần thử rồi, bạn xem đáp án đúng nhé.');
  await checkState('360x740 revealed');

  console.log(`place-sticker no-scroll heights:\n${heights.join('\n')}`);
  expect(failures, 'states that scroll inside the panel or shrink a cell').toEqual([]);
  expect(errors).toEqual([]);
});
