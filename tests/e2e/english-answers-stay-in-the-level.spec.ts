// An English question in a level stands in the middle of what heading, remark and buttons leave it.
// On upright phones a remark of two lines took some of that room, and a line under a board made the
// board taller: every answer moved while the finger was already on its way to the next one. Here a
// question of every kind is answered wrong with real taps, then hinted at: no button may rise as
// long as anything is left of the room below the question, nor sink as long as there is room above.
import { type Page, test } from '@playwright/test';
import type { EnglishScriptSlot } from '../../src/english/english-types';
import { answerBoardWrong } from './english-board-answered-wrong';
import { askInLevelPanel, enterLookLevel, pinDraws } from './english-run-in-level-panel';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { type Press, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'sets its own window sizes');
});

/** The last two leave a question next to no room to spare. */
const WINDOWS = [
  { width: 390, height: 797 },
  { width: 430, height: 932 },
  { width: 438, height: 1024 },
  { width: 375, height: 647 },
  { width: 375, height: 553 },
  { width: 360, height: 640 },
];

/** One question of every kind that can be answered wrong with taps, with a stage that asks it. */
const FORMS: readonly (readonly [stage: number, slot: EnglishScriptSlot])[] = [
  [1, { skillId: 'en-words-a-d', kind: 'listen-pick-picture' }],
  [1, { skillId: 'en-words-a-d', kind: 'match-pairs' }],
  [1, { skillId: 'en-pattern-i-like', kind: 'order-words' }],
  [1, { skillId: 'en-look-u1-pattern', kind: 'fill-pattern' }],
  [1, { skillId: 'en-letters-a-d', kind: 'letter-pick' }],
  [1, { skillId: 'en-listen-sentence', kind: 'listen-choose-sentence' }],
  [15, { skillId: 'en-look-read-answer', kind: 'read-and-answer' }],
  [2, { skillId: 'en-look-initial-sound-match', kind: 'same-initial-sound' }],
  [1, { skillId: 'en-lwb-true-false', kind: 'true-false' }],
  [6, { skillId: 'en-lwb-picture-order', kind: 'number-pictures' }],
  [13, { skillId: 'en-lwb-word-search', kind: 'word-search' }],
  [2, { skillId: 'en-lwb-sentence-builder', kind: 'sentence-builder' }],
  [2, { skillId: 'en-lwb-place-sticker', kind: 'place-sticker' }],
  [2, { skillId: 'en-lwb-color-by-text', kind: 'color-by-text' }],
  [4, { skillId: 'en-lwb-case-pair', kind: 'case-pair' }],
  [9, { skillId: 'en-lwb-spell', kind: 'order-words' }],
];

interface Places {
  readonly buttons: Readonly<Record<string, number>>;
  /** What is left of the room for questions above this one and below it, in px. */
  readonly above: number;
  readonly below: number;
}

/** Where every button of the question stands. Each keeps the number it is given when first seen, and
 * so does its row: a card that a hint puts into another row is not compared. */
const places = (page: Page): Promise<Places> =>
  page.evaluate(async () => {
    while (document.querySelector('button:active')) await new Promise((r) => setTimeout(r, 20));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const room = document.querySelector('#english-test-run .english-run__item') as HTMLElement;
    const question = room.querySelector('.english-widget') as HTMLElement;
    const buttons = [...question.querySelectorAll('button')].filter(
      (button) => button.getClientRects().length > 0,
    );
    const numberOf = (part: HTMLElement) => {
      if (!part.dataset.seen) {
        document.body.dataset.lastSeen = String(Number(document.body.dataset.lastSeen ?? 0) + 1);
        part.dataset.seen = document.body.dataset.lastSeen;
      }
      return part.dataset.seen;
    };
    const nameOf = (button: HTMLElement) =>
      `${numberOf(button.parentElement as HTMLElement)}/${numberOf(button)} "${button.textContent?.trim().slice(0, 12)}"`;
    const [around, asked] = [room.getBoundingClientRect(), question.getBoundingClientRect()];
    return {
      buttons: Object.fromEntries(
        buttons.map((button) => [nameOf(button), button.getBoundingClientRect().top]),
      ),
      above: asked.top - around.top,
      below: around.bottom - asked.bottom,
    };
  });

/** The buttons that stand in none of the places they have had so far, and how far from the nearest. */
function movesOf(earlier: readonly Places[], now: Places) {
  return Object.entries(now.buttons).flatMap(([name, top]) => {
    const moves = earlier.flatMap(({ buttons }) =>
      buttons[name] === undefined ? [] : [top - buttons[name]],
    );
    const [by = 0] = moves.sort((a, b) => Math.abs(a) - Math.abs(b));
    return Math.abs(by) > 2 ? [{ name, by: Math.round(by) }] : [];
  });
}

test('no answer moves when an English question in a level is answered wrong', async ({
  page,
}, info) => {
  await pinDraws(page);
  const press = presser(info);
  await enterLookLevel(page, press, 15);
  const faults: string[] = [];
  const nothingLeft = new Set<string>();
  const compare = (what: string, earlier: readonly Places[], now: Places) => {
    for (const { name, by } of movesOf(earlier, now)) {
      const left = by < 0 ? now.below : now.above;
      if (left > 2) faults.push(`${what}: ${name} by ${by} px, ${Math.round(left)} px are left`);
      else nothingLeft.add(what);
    }
  };
  for (const size of WINDOWS) {
    await page.setViewportSize(size);
    for (const [stage, slot] of FORMS) {
      await askInLevelPanel(page, [slot], stage);
      const run = page.locator('#english-test-run .english-run');
      await expect(run.locator('.english-widget')).toBeVisible();
      const what = `${slot.skillId} ${size.width}x${size.height}`;
      let before = await places(page);
      const noting: Press = async (target) => {
        before = await places(page);
        await press(target);
      };
      expect(await answerBoardWrong(page, run, noting), what).toBe(true);
      await expect(run.locator('.english-feedback')).not.toBeEmpty();
      // Once it is over a question takes the middle again.
      await expect(run.locator('.english-next'), `${what} is over`).toBeHidden();
      const answered = await places(page);
      compare(what, [before], answered);
      const hint = run.locator('.english-hint');
      if (!(await hint.isVisible()) || !(await hint.isEnabled())) continue;
      await press(hint);
      // A board that had to rise may come back once there is room again.
      compare(`${what} with a hint`, [answered, before], await places(page));
    }
  }
  expect(faults).toEqual([]);
  // A board that grows by more than its room holds has to rise: a few do, on the smaller phones.
  expect([...nothingLeft].length, [...nothingLeft].join(', ')).toBeLessThanOrEqual(12);
});

test('a button beside the cards does not slide away as they go up', async ({ page }, info) => {
  await pinDraws(page);
  const press = presser(info);
  await enterLookLevel(page, press, 15);
  await page.setViewportSize({ width: 740, height: 360 });
  const run = page.locator('#english-test-run .english-run');
  for (const stage of [6, 11]) {
    await askInLevelPanel(
      page,
      [{ skillId: 'en-lwb-sentence-builder', kind: 'sentence-builder' }],
      stage,
    );
    const lefts: number[] = [];
    const note = async () => {
      await places(page);
      lefts.push((await run.locator('.english-check').boundingBox())?.x ?? Number.NaN);
    };
    const noting: Press = async (target) => {
      await note();
      await press(target);
    };
    expect(await answerBoardWrong(page, run, noting), `stage ${stage}`).toBe(true);
    await expect(run.locator('.english-feedback')).not.toBeEmpty();
    await note();
    expect(Math.max(...lefts) - Math.min(...lefts), `stage ${stage}`).toBeLessThanOrEqual(2);
  }
});
