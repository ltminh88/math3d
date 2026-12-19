// Value-check must fit the asking panel without scrolling inside it, in every
// state: asking, hint rung 1 (a wrong scene removed), after a wrong check (the
// same-pick status line showing), hint rung 2 (the right scene lit), solved and
// revealed (the gloss showing in both). The pack is faked with `page.route`
// (placeholder sentence of six words, about 32 characters; placeholder gloss of
// about 34), and the seeded run is moved into the real level layer with the look
// panel's own asking classes, like the case-pair spec: the level is entered
// first so its stylesheet is loaded and its layer is the frame a child sees.
// Measured on the phone and the tablet in portrait and landscape, on the
// desktop, plus 360x740, 667x375, 740x360, 844x390 and 915x412 steps. Scroll
// heights alone miss clipped or covered text, so every visible line and button
// is also box-checked: inside the run's visible box and clear of the header,
// the feedback line and the footer. The compact board is only for low frames:
// on the tablet in portrait the regular sentence size must come back.
import { type Locator, type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { bootForWorkbook } from './look-wb-number-pictures-helpers';
import { currentAnswer, runState } from './look-wb-variants-helpers';
import { presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const STAGE = 2;
const SLOT = {
  skillId: 'en-lwb-value-check',
  kind: 'value-check',
  valueCheckUnit: 1,
  ownFallback: { skillId: 'en-lwb-sentence-builder', kind: 'sentence-builder' },
} as const;
const SENTENCE = 'Zib wug tib placeholder word go.';
const GLOSS = 'Nghĩa giữ chỗ cho bài kiểm tra này';
// Twelve copies of the one unit item: a run never plays one pack item twice,
// and the six sizes below take two value-check rounds each.
const FAKE_PACK = {
  version: 1,
  book: 'look-wb',
  itemStages: Array.from({ length: 12 }, () => STAGE),
  items: Array.from({ length: 12 }, () => ({
    kind: 'value-check',
    skillId: 'en-lwb-value-check',
    source: 'pack',
    key: 'look-wb.value.1',
    unit: 1,
    sentence: SENTENCE,
    gloss: GLOSS,
    clipId: 'look-wb-value-u1',
    clip: 'data:audio/mpeg;base64,AAAA',
  })),
};

const scene = (page: Page, index: number): Locator => page.locator('.english-vc-scene').nth(index);
const check = (page: Page): Locator => page.locator('.english-vc-check');

async function answer(page: Page): Promise<number> {
  const expected = await currentAnswer(page);
  if (expected?.kind !== 'value-check') throw new Error('no value-check answer');
  return expected.index;
}

/** The wrong scene a hint has not removed (or, with `removed`, the one it has). */
async function wrongScene(page: Page, answerIndex: number): Promise<number> {
  return page.evaluate((answerAt) => {
    const buttons = [...document.querySelectorAll('.english-vc-scene')];
    return buttons.findIndex((b, i) => i !== answerAt && !b.classList.contains('eliminated'));
  }, answerIndex);
}

interface Measured {
  scroll: number;
  client: number;
  panelScroll: number;
  panelClient: number;
  itemScroll: number;
  itemClient: number;
  sideways: number;
  itemSideways: number;
  smallest: number;
  narrowest: number;
  sentenceFont: number;
  problems: string[];
}

/** Sideways overflow of the run and its item while the hint pulse is held at its widest. */
async function sidewaysAtPulsePeak(page: Page): Promise<number> {
  return page.evaluate(() => {
    const run = document.querySelector('.english-run');
    const item = run?.querySelector('.english-run__item');
    const cell = run?.querySelector<HTMLElement>('.english-vc-scene.pulse');
    if (!run || !item || !cell) throw new Error('run, item or pulsing scene missing');
    const running = () => cell.getAnimations().find((a) => a instanceof CSSAnimation);
    if (!running()) {
      // The pulse already ended on a slow run: start it again the way the board does.
      cell.classList.remove('pulse');
      void cell.offsetWidth;
      cell.classList.add('pulse');
    }
    const pulse = running();
    if (!pulse) throw new Error('the hinted scene has no pulse animation');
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
    // A tapped scene is still sliding back from its pressed offset and a hinted
    // scene pulses: wait for finite animations to end before reading boxes.
    await Promise.all(
      document
        .getAnimations()
        .filter((a) => Number.isFinite(Number(a.effect?.getComputedTiming().endTime)))
        .map((a) => a.finished.catch(() => undefined)),
    );
    const run = document.querySelector('.english-run');
    const panel = document.getElementById('english-test-run');
    const item = run?.querySelector('.english-run__item');
    const sentence = run?.querySelector('.english-vc-sentence');
    if (!run || !panel || !item || !sentence)
      throw new Error('run, panel, item or sentence missing');
    const cells = [...run.querySelectorAll('.english-vc-scene')];
    const targets = cells.map((el) => el.getBoundingClientRect().height);
    const widths = cells.map((el) => el.getBoundingClientRect().width);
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
    add('sentence', '.english-vc-sentence');
    add('gloss', '.english-vc-gloss');
    add('status', '.english-vc-status');
    add('check button', '.english-vc-check');
    add('listen button', '.english-vc-listen');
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
      scroll: run.scrollHeight,
      client: run.clientHeight,
      panelScroll: panel.scrollHeight,
      panelClient: panel.clientHeight,
      itemScroll: item.scrollHeight,
      itemClient: item.clientHeight,
      sideways: run.scrollWidth - run.clientWidth,
      itemSideways: item.scrollWidth - item.clientWidth,
      smallest: Math.min(...targets),
      narrowest: Math.min(...widths),
      sentenceFont: Number.parseFloat(getComputedStyle(sentence).fontSize),
      problems,
    };
  });
}

test('value-check: every state fits the asking panel without inner scrolling', async ({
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
  await page.route('**/api/english-pack', async (route) => {
    const body = (route.request().postDataJSON() ?? {}) as { passphrase?: string };
    if (body.passphrase === 'gia-dinh') {
      await route.fulfill({ status: 200, json: { ok: true, pack: FAKE_PACK } });
    } else {
      await route.fulfill({ status: 401, json: { ok: false, error: 'bad-passphrase' } });
    }
  });
  await bootForWorkbook(page, press, STAGE);
  // The look-wb level's stylesheet loads with the level; its layer is the
  // frame the panel really sits in.
  expect(await page.evaluate(() => window.__game?.enterLevel('look'))).toBe('entered');
  await expect(page.locator('.look-panel')).toBeVisible();
  await page.evaluate(
    ([slots, seed, stage]) => window.__game?.island.startWorkbookScript(slots, seed, stage),
    [Array.from({ length: 14 }, () => SLOT), 7, STAGE] as const,
  );
  await expect(page.locator('#english-test-run .english-widget')).toBeVisible();
  // Round 1 is the slot's own sentence-builder fallback: open the fake pack,
  // build its sentence, and every round after that is the value-check board.
  await press(page.locator('#english-test-run').getByRole('button', { name: 'Phụ huynh' }));
  await expect(page.locator('.english-unlock-dialog')).toBeVisible();
  await page.locator('.english-unlock-dialog__input').fill('gia-dinh');
  await press(page.getByRole('button', { name: 'Mở khóa' }));
  await expect(page.locator('#english-test-run .english-feedback')).toContainText(
    'Đã mở gói bài tập',
  );
  const builder = await currentAnswer(page);
  if (builder?.kind !== 'sentence-builder') throw new Error('no sentence-builder fallback');
  for (const card of builder.cards) {
    await press(
      page
        .locator('.english-bank .english-tile')
        .filter({ hasText: new RegExp(`^${card.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) })
        .first(),
    );
  }
  await press(page.locator('.english-sb-check'));
  await expect(page.locator('#english-test-run .english-feedback')).toHaveText(
    'Đúng rồi! Giỏi lắm.',
  );
  await press(page.locator('#english-test-run .english-next'));
  await expect.poll(async () => (await runState(page))?.round).toBe(2);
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
  await expect(page.locator('.english-widget[data-kind="value-check"]')).toBeVisible();
  expect((await runState(page))?.skillId).toBe('en-lwb-value-check');
  await expect(page.locator('.english-vc-sentence')).toHaveText(SENTENCE);

  const failures: string[] = [];
  const heights: string[] = [];
  // Regular size is owed on the tablet in portrait at its own viewport; the
  // resized steps below are phone/desktop frames, and a low frame (the tablet
  // turned sideways included) takes the compact board.
  const regularOwed = info.project.name === 'tablet-portrait';
  const checkState = async (label: string, ownViewport: boolean) => {
    const m = await measure(page);
    heights.push(
      `${label}: run ${m.scroll}/${m.client}, panel ${m.panelScroll}/${m.panelClient}, ` +
        `item ${m.itemScroll}/${m.itemClient}, sideways run ${m.sideways}, item ${m.itemSideways}, ` +
        `smallest scene ${Math.round(m.smallest)}x${Math.round(m.narrowest)}px, ` +
        `sentence ${m.sentenceFont}px`,
    );
    if (m.scroll > m.client + 1) {
      failures.push(`${label}: run scrollHeight ${m.scroll} > clientHeight ${m.client}`);
    }
    if (m.panelScroll > m.panelClient + 1) {
      failures.push(
        `${label}: panel scrollHeight ${m.panelScroll} > clientHeight ${m.panelClient}`,
      );
    }
    if (m.itemScroll > m.itemClient + 1) {
      failures.push(`${label}: item scrollHeight ${m.itemScroll} > clientHeight ${m.itemClient}`);
    }
    if (m.sideways > 1) failures.push(`${label}: run scrolls sideways ${m.sideways}`);
    if (m.itemSideways > 1) {
      failures.push(`${label}: english-run__item scrolls sideways ${m.itemSideways}`);
    }
    if (m.smallest < 64)
      failures.push(`${label}: smallest scene ${Math.round(m.smallest)}px < 64px`);
    if (m.narrowest < 64)
      failures.push(`${label}: narrowest scene ${Math.round(m.narrowest)}px wide < 64px`);
    if (regularOwed && ownViewport && m.sentenceFont < 30) {
      failures.push(`${label}: sentence ${m.sentenceFont}px < regular 30px`);
    }
    for (const problem of m.problems) failures.push(`${label}: ${problem}`);
  };

  // Two rounds cover the six states; returns the next round number.
  const runStates = async (label: string, round: number, ownViewport: boolean, last = false) => {
    await checkState(`${label} asking`, ownViewport);
    const first = await answer(page);
    await press(page.locator('#english-test-run .english-hint'));
    await expect(page.locator('.english-vc-scene.eliminated')).toHaveCount(1);
    await checkState(`${label} hint-1`, ownViewport);
    const wrong = await wrongScene(page, first);
    await press(scene(page, wrong));
    await press(check(page));
    await expect(page.locator('#english-test-run .english-feedback')).toHaveText(
      'Chưa đúng rồi. Bạn nghe lại câu rồi nhìn kĩ ba bức tranh nhé.',
    );
    await expect(page.locator('.english-vc-status')).toBeVisible();
    await checkState(`${label} after-wrong`, ownViewport);
    await press(page.locator('#english-test-run .english-hint'));
    await expect(page.locator('.english-vc-scene.hinted')).toHaveCount(1);
    await checkState(`${label} hint-2`, ownViewport);
    const spill = await sidewaysAtPulsePeak(page);
    if (spill > 1) failures.push(`${label} hint pulse: ${spill}px sideways at its widest`);
    await press(scene(page, first));
    await press(check(page));
    await expect(page.locator('#english-test-run .english-feedback')).toHaveText(
      'Đúng rồi! Giỏi lắm.',
    );
    await expect(page.locator('.english-vc-gloss')).toHaveText(GLOSS);
    await checkState(`${label} solved`, ownViewport);
    if (label === '844x390') {
      await page.screenshot({ path: info.outputPath('value-check-phone-landscape-solved.png') });
    }
    await press(page.locator('#english-test-run .english-next'));
    await expect.poll(async () => (await runState(page))?.round).toBe(round + 1);

    const second = await answer(page);
    const wrongA = (second + 1) % 3;
    const wrongB = (second + 2) % 3;
    await press(scene(page, wrongA));
    await press(check(page));
    await press(scene(page, wrongB));
    await press(check(page));
    await expect(page.locator('#english-test-run .english-feedback')).toHaveText(
      'Hết 2 lần thử rồi, bạn xem đáp án đúng nhé.',
    );
    await expect(page.locator('.english-vc-scene.revealed')).toHaveCount(1);
    await expect(page.locator('.english-vc-gloss')).toHaveText(GLOSS);
    await checkState(`${label} revealed`, ownViewport);
    if (label === '844x390') {
      await page.screenshot({
        path: info.outputPath('value-check-phone-landscape-revealed.png'),
      });
    }
    if (!last) {
      await press(page.locator('#english-test-run .english-next'));
      await expect.poll(async () => (await runState(page))?.round).toBe(round + 2);
    }
    return round + 2;
  };

  const size = `${page.viewportSize()?.width}x${page.viewportSize()?.height}`;
  let round = await runStates(size, 2, true);
  // The narrow phone, then the phone turned sideways (the installed
  // layout) at two common sizes.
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

  console.log(`value-check no-scroll heights:\n${heights.join('\n')}`);
  expect(failures, 'states that scroll, clip, cover text or shrink a scene').toEqual([]);
  expect(errors).toEqual([]);
});
