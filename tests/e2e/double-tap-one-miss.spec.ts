// A double tap on a wrong answer is one miss, on every screen. The two taps
// are sent through CDP with timestamps 0.11 s apart and no await between
// them, so they land the way an eager finger lands them; the page's own
// click timestamps are read back to prove the gap. Two double taps must
// still be only two misses (no reveal); a deliberate third miss after a
// pause reveals, as before.
import { type Locator, type Page, test } from '@playwright/test';
import { answerRight, islandAnswer, nextRound, startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name === 'ipad-safari', 'CDP touch timestamps need Chromium');
});

/** Record the timestamps of the clicks the page sees, from now on. */
async function watchClicks(page: Page): Promise<void> {
  await page.evaluate(() => {
    const seen: number[] = [];
    (window as unknown as { __clickStamps: number[] }).__clickStamps = seen;
    document.addEventListener('click', (event) => seen.push(event.timeStamp), true);
  });
}

const clickStamps = (page: Page): Promise<number[]> =>
  page.evaluate(() => (window as unknown as { __clickStamps: number[] }).__clickStamps);

let touchId = 0;

/** Two taps on the middle of `target`, 0.11 s apart by their timestamps. */
async function doubleTap(page: Page, target: Locator): Promise<void> {
  // A pause between pairs, so the second pair's timestamps follow the first.
  await page.waitForTimeout(300);
  const box = await target.boundingBox();
  if (!box) throw new Error('double tap target has no box');
  const point = { x: box.x + box.width / 2, y: box.y + box.height / 2, id: ++touchId };
  const cdp = await page.context().newCDPSession(page);
  const base = await page.evaluate(() => (performance.timeOrigin + performance.now()) / 1000);
  const sends: Promise<unknown>[] = [];
  for (const at of [base, base + 0.11]) {
    sends.push(
      cdp.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [point],
        timestamp: at,
      }),
    );
    sends.push(
      cdp.send('Input.dispatchTouchEvent', {
        type: 'touchEnd',
        touchPoints: [],
        timestamp: at + 0.01,
      }),
    );
  }
  await Promise.all(sends);
  // The page saw two clicks about 110 ms apart (the second may be held back
  // from its button, but the guard still sees it on the way down).
  await expect.poll(async () => (await clickStamps(page)).length).toBeGreaterThanOrEqual(2);
  const stamps = await clickStamps(page);
  const gap = (stamps[stamps.length - 1] as number) - (stamps[stamps.length - 2] as number);
  expect(gap, 'the two taps land 0.11 s apart').toBeGreaterThan(60);
  expect(gap, 'the two taps land 0.11 s apart').toBeLessThan(160);
  await page.evaluate(() => {
    (window as unknown as { __clickStamps: number[] }).__clickStamps.length = 0;
  });
}

/** One deliberate tap, after the rests have ended. */
async function singleTap(page: Page, target: Locator): Promise<void> {
  await page.waitForTimeout(650);
  const box = await target.boundingBox();
  if (!box) throw new Error('tap target has no box');
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
}

/** Start a seeded English run inside the island level's layer, as a child sees it. */
async function startSeededRun(page: Page, stage: number, seed: number): Promise<void> {
  await startPlaying(page);
  expect(await page.evaluate(() => window.__game?.enterLevel('island'))).toBe('entered');
  await expect(page.locator('.island-panel')).toBeVisible();
  await page.evaluate(([s, n]) => window.__game?.island.start(s, n), [stage, seed] as const);
  await page.evaluate(() => {
    const layer = document.querySelector('.level-layer');
    const el = document.getElementById('english-test-run');
    if (!layer || !el) throw new Error('level layer or test run missing');
    for (const panel of layer.querySelectorAll('.island-panel')) {
      if (panel !== el) panel.remove();
    }
    el.className = 'island-panel glass english-panel--asking';
    layer.appendChild(el);
  });
  await expect(page.locator('.english-run')).toBeVisible();
}

test('an English choice board: two double taps on a wrong picture are two misses', async ({
  page,
}, info) => {
  const tap = !!info.project.use.hasTouch;
  await startSeededRun(page, 1, 3);
  const choiceKinds = [
    'listen-pick-picture',
    'letter-pick',
    'fill-pattern',
    'listen-choose-sentence',
    'read-and-answer',
  ];
  for (let round = 1; round <= 8; round++) {
    const kind = await page.evaluate(() => window.__game?.island.state()?.kind);
    if (kind && choiceKinds.includes(kind)) break;
    await answerRight(page, tap);
    await nextRound(page, tap, round + 1);
    if (round === 8) throw new Error('no choice round in the seeded run');
  }
  const expected = await islandAnswer(page);
  if (!expected || !('index' in expected)) throw new Error('choice round expected');
  const choices = page.locator('.english-choice-grid .english-choice');
  const wrong = choices.nth((expected.index + 1) % (await choices.count()));
  await watchClicks(page);
  await doubleTap(page, wrong);
  await doubleTap(page, wrong);
  await expect(page.locator('.english-next')).toBeHidden();
  await singleTap(page, wrong);
  await expect(page.locator('.english-next')).toBeVisible();
});

test('the initial-sound grid: the check button rests until the picks change', async ({
  page,
}, info) => {
  const tap = !!info.project.use.hasTouch;
  await startSeededRun(page, 10, 38);
  for (let round = 1; round <= 12; round++) {
    const kind = await page.evaluate(() => window.__game?.island.state()?.kind);
    if (kind === 'same-initial-sound') break;
    await answerRight(page, tap);
    await nextRound(page, tap, round + 1);
    if (round === 12) throw new Error('no initial-sound round in the seeded run');
  }
  const expected = await islandAnswer(page);
  if (expected?.kind !== 'same-initial-sound') throw new Error('sound round expected');
  const names = await page
    .locator('.english-initial-sound-grid .english-choice')
    .evaluateAll((els) => els.map((el) => el.getAttribute('aria-label') ?? ''));
  const wrongNames = names.filter((name) => name && !expected.words.includes(name));
  const [firstWrong, secondWrong] = wrongNames as [string, string];
  const check = page.locator('.english-check');
  await page.getByRole('button', { name: firstWrong, exact: true }).tap();
  await watchClicks(page);
  await doubleTap(page, check);
  // Still resting: another deliberate check with the same picks is no miss.
  await singleTap(page, check);
  await expect(page.locator('.english-next')).toBeHidden();
  // Change the picks and the check counts again; twice more reveals.
  await page.getByRole('button', { name: firstWrong, exact: true }).tap();
  await page.getByRole('button', { name: secondWrong, exact: true }).tap();
  await singleTap(page, check);
  await expect(page.locator('.english-next')).toBeHidden();
  await page.getByRole('button', { name: secondWrong, exact: true }).tap();
  await page.getByRole('button', { name: firstWrong, exact: true }).tap();
  await singleTap(page, check);
  await expect(page.locator('.english-next')).toBeVisible();
});

test('a step card in the cave: two double taps on a wrong choice are two misses', async ({
  page,
}, info) => {
  const tap = !!info.project.use.hasTouch;
  await startPlaying(page);
  await page.evaluate(() =>
    window.__game?.seedProgress({
      bridgeComplete: true,
      completedLevels: ['field', 'forest', 'city', 'tower', 'garden', 'valley', 'workshop'],
    }),
  );
  await page.evaluate(() => window.__game?.teleportToGate('cave'));
  const interact = page.locator('#interact');
  await expect(interact).toContainText('Vào Cổng Hang Đố Vui');
  if (tap) await interact.tap();
  else await interact.click();
  await expect(page.locator('.cave-panel')).toBeVisible();

  const caveState = () => page.evaluate(() => window.__cave?.state());
  // Play steps right until a choice or verdict step, across chambers.
  let wrongButton: Locator | null = null;
  let step = -1;
  for (let guard = 0; guard < 60 && !wrongButton; guard++) {
    const state = await caveState();
    if (!state) throw new Error('cave state missing');
    const e = state.expected;
    if (!e) {
      const next = page.locator('.cave-next');
      if (tap) await next.tap();
      else await next.click();
      continue;
    }
    step = state.stepIndex;
    if (e.kind === 'choice') {
      wrongButton = page.locator('.cave-card .kit-choices button').nth(e.index === 0 ? 1 : 0);
    } else if (e.kind === 'verdict') {
      wrongButton = page.locator(`.cave-card [data-verdict="${!e.answer}"]`);
    } else if (e.kind === 'multi') {
      const ids = e.ids.length < e.all.length ? e.all : e.all.slice(0, 1);
      for (const id of ids) await page.locator(`.cave-card [data-choice="${id}"]`).tap();
      wrongButton = page.locator('.cave-card .kit-multi__done');
    } else if (e.kind === 'number') {
      const pad = page.locator('.cave-card .kit-pad');
      for (const digit of String(e.answer)) {
        await pad.getByRole('button', { name: digit, exact: true }).tap();
      }
      await pad.getByRole('button', { name: 'Xong' }).tap();
    } else {
      throw new Error(`unexpected cave step ${e.kind} before a choice step`);
    }
  }
  if (!wrongButton) throw new Error('no choice or verdict step in the cave');
  await watchClicks(page);
  await doubleTap(page, wrongButton);
  await doubleTap(page, wrongButton);
  expect((await caveState())?.stepIndex, 'two double taps are two misses, no reveal').toBe(step);
  await singleTap(page, wrongButton);
  await expect.poll(async () => (await caveState())?.stepIndex).not.toBe(step);
});

test('the field equations: two double taps on Check are two misses', async ({ page }) => {
  await startPlaying(page);
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.seedStageProgress('field', [2]));
  await page.evaluate(() => window.__game?.teleportToGate('field'));
  const interact = page.locator('#interact');
  await expect(interact).toContainText('Vào Cổng Cánh Đồng Phép Tính');
  await interact.click();
  await page.waitForFunction(() => window.__field?.state().phase !== undefined);
  // Play rounds right until an equations round asks.
  for (let guard = 0; guard < 5; guard++) {
    const state = await page.evaluate(() => window.__field?.state());
    if (!state) throw new Error('field state missing');
    if (state.type === 'equations' && state.phase === 'answer') break;
    if (state.phase === 'planting') {
      await page.keyboard.press('ArrowRight');
      for (let r = 0; r < state.rows; r++) {
        for (let k = 0; k < state.cols; k++) {
          await page.keyboard.press('Enter');
          if (k < state.cols - 1)
            await page.keyboard.press(r % 2 === 0 ? 'ArrowRight' : 'ArrowLeft');
        }
        if (r < state.rows - 1) await page.keyboard.press('ArrowDown');
      }
      await page.waitForFunction(() => window.__field?.state().phase === 'answer');
    }
    const asking = await page.evaluate(() => window.__field?.state());
    if (!asking) throw new Error('field state missing');
    if (asking.type === 'equations') break;
    await page.keyboard.type(String(asking.answer));
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => window.__field?.state().phase === 'solved');
    await page.locator('.field-next').click();
    await page.waitForFunction(() => window.__field?.state().phase !== 'solved');
  }
  const state = await page.evaluate(() => window.__field?.state());
  if (state?.type !== 'equations') throw new Error('no equations round in stage 2');
  // Pick one wrong equation and check it, twice by double tap.
  const wrongId = await page.evaluate((correct: string[]) => {
    const cards = [...document.querySelectorAll('.field-answers [data-option]')];
    return cards
      .map((c) => c.getAttribute('data-option'))
      .find((id) => id && !correct.includes(id));
  }, state.correctOptions);
  const wrongCard = page.locator(`.field-answers [data-option="${wrongId}"]`);
  const rightCard = page.locator(`.field-answers [data-option="${state.correctOptions[0]}"]`);
  const check = page.locator('.field-equations .primary');
  await watchClicks(page);
  // Each wrong check is a double tap: two of them are two misses, no reveal.
  for (let miss = 0; miss < 2; miss++) {
    await wrongCard.tap();
    await rightCard.tap();
    await doubleTap(page, check);
    expect(
      await page.evaluate(() => window.__field?.state().phase),
      'a double tap on Check is one miss',
    ).toBe('answer');
  }
  await wrongCard.tap();
  await rightCard.tap();
  await singleTap(page, check);
  await page.waitForFunction(() => window.__field?.state().phase === 'solved');
});
