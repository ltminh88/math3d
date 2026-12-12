// Color-by-text must fit the asking panel without scrolling inside it, in every
// state: asking, after a wrong check (the same-painting status line is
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
    return {
      scroll: run.scrollHeight,
      client: run.clientHeight,
      panelScroll: panel.scrollHeight,
      panelClient: panel.clientHeight,
      smallest: Math.min(...targets),
    };
  });
}

test('color-by-text: every state fits the asking panel without inner scrolling', async ({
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
  await expect(page.locator('.english-widget[data-kind="color-by-text"]')).toBeVisible();
  expect((await runState(page))?.skillId).toBe('en-lwb-color-by-text');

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
    // A tall frame keeps the regular board: swatch cells are at least 88px.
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
  await paintPair(page, press, { color: (first.color + 1) % 3, object: first.object });
  await press(check(page));
  await expect(feedback(page)).toHaveText('Chưa đúng rồi. Bạn nghe lại câu rồi thử tô lại nhé.');
  await expect(page.locator('.english-cbt-status')).toBeVisible();
  await checkState(`${size} after-wrong`);
  await press(swatch(page, first.color));
  await press(check(page));
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
  await expect(page.locator('.english-gloss')).toBeVisible();
  await checkState(`${size} solved`);
  await nextRound(page, press, 2);

  // Round 2: both hints, then solved.
  await press(page.locator('.english-hint'));
  await press(page.locator('.english-hint'));
  await checkState(`${size} after-2-hints`);
  const second = await answer(page);
  await paintPair(page, press, second);
  await press(check(page));
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
  await nextRound(page, press, 3);

  // Round 3: two wrong paintings reveal the answer (gloss showing).
  const third = await answer(page);
  await paintPair(page, press, { color: third.color, object: (third.object + 1) % 3 });
  await press(check(page));
  await press(object(page, (third.object + 2) % 3));
  await press(check(page));
  await expect(feedback(page)).toHaveText('Hết 2 lần thử rồi, bạn xem đáp án đúng nhé.');
  await expect(page.locator('.english-gloss')).toBeVisible();
  await checkState(`${size} revealed`);
  await nextRound(page, press, 4);

  // The same states at 360x740, the narrow phone step.
  await page.setViewportSize({ width: 360, height: 740 });
  await checkState('360x740 asking');
  const fourth = await answer(page);
  await paintPair(page, press, { color: (fourth.color + 1) % 3, object: fourth.object });
  await press(check(page));
  await expect(page.locator('.english-cbt-status')).toBeVisible();
  await checkState('360x740 after-wrong');
  await press(swatch(page, fourth.color));
  await press(check(page));
  await expect(feedback(page)).toHaveText('Đúng rồi! Giỏi lắm.');
  await checkState('360x740 solved');
  await nextRound(page, press, 5);

  await press(page.locator('.english-hint'));
  await press(page.locator('.english-hint'));
  await checkState('360x740 after-2-hints');
  const fifth = await answer(page);
  await paintPair(page, press, { color: fifth.color, object: (fifth.object + 1) % 3 });
  await press(check(page));
  await press(object(page, (fifth.object + 2) % 3));
  await press(check(page));
  await expect(feedback(page)).toHaveText('Hết 2 lần thử rồi, bạn xem đáp án đúng nhé.');
  await checkState('360x740 revealed');

  console.log('color-by-text no-scroll heights:\n' + heights.join('\n'));
  expect(failures, 'states that scroll inside the panel or shrink a cell').toEqual([]);
  expect(errors).toEqual([]);
});
