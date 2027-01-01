// A board with cards to put in order, in the moments when something around it changes: the last card
// goes up and "Done" comes up in its place, a remark or a hint opens in a box that is full already,
// the device is turned. The cards a child taps next stay under the finger, and what has only just
// come up there is not pressed by the second tap of a pair.
import { type Locator, type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

/** Nothing under the finger moves by more than a hair. */
const A_HAIR = 2;

const framesDrawn = (page: Page): Promise<void> =>
  page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
  );

/** A question in the practice box of a window of this size; comes back with the right order. */
async function ask(
  page: Page,
  [width, height]: readonly [number, number],
  question: readonly [skill: string, seed: number, tier: 1 | 2 | 3],
): Promise<readonly number[]> {
  await page.setViewportSize({ width, height });
  const answer = await page.evaluate(([skill, seed, tier]) => {
    const [first] = window.__game?.openPracticeItem(skill, seed, tier).steps ?? [];
    return first?.kind === 'order' ? first.answer : [];
  }, question);
  expect(answer.length, `${question.join(':')}: cards to put in order`).toBeGreaterThan(1);
  await waitDialogSettled(page);
  await framesDrawn(page);
  return answer;
}

const sendUp = (box: Locator, card: number): Promise<void> =>
  box.locator(`.kit-order__bank [data-tile="${card}"]`).tap();

/** Where these parts stand once no button is pressed any more: a pressed one is drawn lower. */
async function standing(page: Page, parts: Locator): Promise<number[][]> {
  await expect.poll(() => page.evaluate(() => !document.querySelector('button:active'))).toBe(true);
  await framesDrawn(page);
  return parts.evaluateAll((all) =>
    all.map((part) => {
      const { left, top, width } = part.getBoundingClientRect();
      return [left, top, width];
    }),
  );
}
const farthest = (before: number[][], now: number[][]): number =>
  Math.max(
    ...now.flatMap((place, i) => place.map((v, j) => Math.abs(v - (before[i]?.[j] ?? 1e4)))),
  );

test('a remark and a hint in a full box leave the cards in the slots where they are', async ({
  page,
}) => {
  await startPlaying(page);
  const box = page.locator('#dialog-content');
  const inSlots = box.locator('.kit-order__slots .kit-order__tile');
  for (const [size, question, hints] of [
    [[360, 740], ['viet1-stage6', 6, 2], 0],
    [[375, 553], ['viet1-stage4', 41, 2], 3],
    [[360, 616], ['viet1-stage13', 24, 2], 3],
  ] as const) {
    const answer = await ask(page, size, question);
    // Every card one slot too far: a wrong answer, whatever the question.
    for (const card of [...answer.slice(1), ...answer.slice(0, 1)]) await sendUp(box, card);
    const before = await standing(page, inSlots);
    await box.locator('.kit-order__done').tap();
    await expect(box.locator('.feedback')).not.toBeEmpty();
    const where = `${question.join(':')} at ${size.join('x')}`;
    expect(farthest(before, await standing(page, inSlots)), where).toBeLessThanOrEqual(A_HAIR);
    for (let hint = 1; hint <= hints; hint++) {
      await box.locator('.daily-hint').click({ force: true });
      const moved = farthest(before, await standing(page, inSlots));
      expect(moved, `${where}, hint ${hint}`).toBeLessThanOrEqual(A_HAIR);
    }
  }
});

test('turned sideways and back in the middle of a question, the board stands where it stood', async ({
  page,
}) => {
  await startPlaying(page);
  const box = page.locator('#dialog-content');
  const parts = box.locator('.kit-order__slots, .kit-order__bank, .kit-order__tile');
  for (const question of [
    ['viet1-stage13', 24, 2],
    ['viet1-stage10', 9, 2],
  ] as const) {
    const answer = await ask(page, [390, 844], question);
    for (const card of answer.slice(0, 2)) await sendUp(box, card);
    const before = await standing(page, parts);
    for (const [width, height] of [
      [844, 390],
      [390, 844],
    ] as const) {
      await page.setViewportSize({ width, height });
      await framesDrawn(page);
    }
    const moved = farthest(before, await standing(page, parts));
    expect(moved, question.join(':')).toBeLessThanOrEqual(A_HAIR);
  }
});

test('on a phone held sideways four numbers lie in one row, and those left stay there', async ({
  page,
}) => {
  await startPlaying(page);
  const box = page.locator('#dialog-content');
  for (const size of [
    [740, 360],
    [640, 360],
  ] as const) {
    const answer = await ask(page, size, ['g1-number-sequence', 7, 3]);
    expect(answer).toHaveLength(4);
    for (const [i, card] of answer.slice(0, 3).entries()) {
      const left = answer.slice(i + 1).map((one) => `.kit-order__bank [data-tile="${one}"]`);
      const before = await standing(page, box.locator(left.join()));
      await sendUp(box, card);
      const moved = farthest(before, await standing(page, box.locator(left.join())));
      expect(moved, `${size.join('x')}, ${i + 1} up`).toBeLessThanOrEqual(A_HAIR);
    }
  }
});

test('"Done" rests for a moment when it comes up where the last card of a story lay', async ({
  page,
}) => {
  await page.addInitScript(() => Object.assign(globalThis, { __VIET1_READY__: true }));
  await openAs(page, GRADE1_NAME);
  expect(await page.evaluate(() => window.__game?.enterHomeLevel('viet1', 1))).toBe('entered');
  await expect(page.locator('.viet1-panel .kit-step')).toBeVisible();
  for (const [width, height] of [
    [1194, 834],
    [844, 390],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => void window.__levelSweep?.present('viet1-stage23', 1, 2));
    await framesDrawn(page);
    const found = await page.evaluate(async () => {
      const board = document.querySelector('.viet1-panel .kit-order') as HTMLElement;
      const done = board.querySelector('.kit-order__done') as HTMLElement;
      /** A finger on the middle of `button`. */
      const tap = (button: Element): DOMRect => {
        const place = button.getBoundingClientRect();
        const at = {
          bubbles: true,
          cancelable: true,
          detail: 1,
          isPrimary: true,
          clientX: (place.left + place.right) / 2,
          clientY: (place.top + place.bottom) / 2,
        };
        button.dispatchEvent(new PointerEvent('pointerdown', at));
        button.dispatchEvent(new MouseEvent('click', at));
        return place;
      };
      const cards = [...board.querySelectorAll('.kit-order__bank .kit-order__tile')];
      cards.sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
      const hidden = done.getClientRects().length === 0;
      let last = new DOMRect();
      for (const card of cards) last = tap(card);
      const now = done.getBoundingClientRect();
      const middle = (last.left + last.right) / 2;
      const wait = (ms: number) => new Promise((then) => setTimeout(then, ms));
      const rests = () => done.getAttribute('aria-disabled') === 'true';
      await wait(300);
      const afterAQuarter = rests();
      await wait(200);
      return {
        hiddenBefore: hidden,
        underTheFinger: now.left <= middle && middle <= now.right,
        afterAQuarter,
        afterHalfASecond: rests(),
      };
    });
    expect(found, `${width}x${height}`).toEqual({
      hiddenBefore: true,
      underTheFinger: true,
      afterAQuarter: true,
      afterHalfASecond: false,
    });
  }
});
