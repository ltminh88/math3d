// Cards to put in order: the card a child taps goes up into a slot. The cards still lying below used
// to slide together and stretch at once, and the first one that went up pushed them all down, so
// the finger coming down for the next card met another one. Here real taps send the cards up one
// after the other, in the practice box of every subject and in a level: what is left stays where
// it is, the button below too, and a card that is sent back lies where it lay before.
import { type Locator, type Page, test } from '@playwright/test';
import { openStepCardLevel } from './ipad-answers-stay-measure';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { openEnglishQuestion, openPracticeWithEnglish } from './practice-english-questions';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

const WINDOWS = [
  { width: 1194, height: 810 },
  { width: 834, height: 1170 },
  { width: 704, height: 786 },
  { width: 390, height: 797 },
  { width: 360, height: 616 },
];

/** Lengths, numbers (four cards), words beside a picture, long words, and events of a story. */
const BOARDS = [
  ['meas-len-order', 1, 1],
  ['g1-number-sequence', 7, 3],
  ['viet1-stage10', 148, 2],
  ['viet1-stage20', 49, 2],
  ['viet1-stage23', 26, 2],
] as const;

/** Nothing under the finger moves by more than a hair. */
const A_HAIR = 2;

const framesDrawn = (page: Page): Promise<void> =>
  page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
  );

const waiting = (board: Locator): Locator =>
  board.locator(':is(.kit-order__bank .kit-order__tile, .english-bank .english-tile)');
const slots = (board: Locator): Locator =>
  board.locator(':is(.kit-order__slot, .english-slot)').getByRole('button');

/** Where every card in the bank lies, by its name, and the button under them. */
const places = (board: Locator): Promise<Record<string, [number, number, number]>> =>
  board.evaluate((el) => {
    const cards = el.querySelectorAll(
      '.kit-order__bank .kit-order__tile, .english-bank .english-tile',
    );
    const done = el.querySelector('.kit-order__done, .english-check');
    const at = [...cards].map((card, i): [string, Element] => {
      const { tile, tileId } = (card as HTMLElement).dataset;
      return [`card ${tile ?? tileId ?? i}`, card];
    });
    if (done) at.push(['the button', done]);
    return Object.fromEntries(
      at.map(([name, part]) => {
        const { left, top, width } = part.getBoundingClientRect();
        return [name, [left, top, width] as [number, number, number]];
      }),
    );
  });

/** Sends every card up with a tap, the last ones first and last, and one of them back. */
async function faultsOf(page: Page, board: Locator, what: string): Promise<string[]> {
  const faults: string[] = [];
  const atFirst = await places(board);
  const cards = await waiting(board).count();
  expect(cards, `${what}: cards`).toBeGreaterThan(2);
  const compare = async (then: string) => {
    await expect
      .poll(() => page.evaluate(() => !document.querySelector('button:active')))
      .toBe(true);
    await framesDrawn(page);
    for (const [name, now] of Object.entries(await places(board))) {
      const far = Math.max(...now.map((v, i) => Math.abs(v - (atFirst[name]?.[i] ?? 0))));
      if (far > A_HAIR) faults.push(`${what}, ${then}: ${name} moved by ${Math.round(far)} px`);
    }
  };
  for (let up = 1; up <= cards; up++) {
    await waiting(board).first().tap();
    await expect(waiting(board)).toHaveCount(cards - up);
    await compare(`${up} up`);
  }
  await slots(board).nth(1).tap();
  await expect(waiting(board)).toHaveCount(1);
  await compare('one sent back');
  return faults;
}

test('the cards left in the practice box stay where they are', async ({ page }) => {
  await startPlaying(page);
  const faults: string[] = [];
  for (const size of WINDOWS) {
    await page.setViewportSize(size);
    for (const [skill, seed, tier] of BOARDS) {
      await page.evaluate(([id, s, t]) => void window.__game?.openPracticeItem(id, s, t), [
        skill,
        seed,
        tier,
      ] as const);
      await waitDialogSettled(page);
      await framesDrawn(page);
      const board = page.locator('#dialog-content .kit-order');
      faults.push(...(await faultsOf(page, board, `${skill} ${size.width}x${size.height}`)));
    }
  }
  expect(faults).toEqual([]);
});

test('the words left of an English sentence stay where they are', async ({ page }) => {
  await openPracticeWithEnglish(page);
  const faults: string[] = [];
  for (const size of WINDOWS)
    for (const [skillId, box, seed] of [
      ['en-pattern-i-like', 3, 255],
      ['en-look-u8-pattern', 5, 450],
    ] as const) {
      await page.setViewportSize(size);
      await openEnglishQuestion(page, { skillId, box, seed });
      await framesDrawn(page);
      const board = page.locator('#dialog-content .english-widget');
      faults.push(...(await faultsOf(page, board, `${skillId} ${size.width}x${size.height}`)));
    }
  expect(faults).toEqual([]);
});

test('the cards left in a level stay where they are', async ({ page }) => {
  await openStepCardLevel(page, 'vi', 'workshop');
  const faults: string[] = [];
  for (const size of WINDOWS) {
    await page.setViewportSize(size);
    await page.evaluate(() => void window.__levelSweep?.present('meas-len-order', 4, 3));
    await framesDrawn(page);
    const board = page.locator('.workshop-panel .kit-order');
    faults.push(...(await faultsOf(page, board, `workshop ${size.width}x${size.height}`)));
  }
  expect(faults).toEqual([]);
});

test('no empty place makes the practice box scroll once hints and a remark are open', async ({
  page,
}) => {
  await startPlaying(page);
  const faults: string[] = [];
  for (const size of [
    { width: 375, height: 647 },
    { width: 360, height: 616 },
    { width: 667, height: 375 },
  ]) {
    await page.setViewportSize(size);
    for (const [skill, seed, tier] of BOARDS.slice(1, 4)) {
      const answer = await page.evaluate(
        ([id, s, t]) => {
          const [first] = window.__game?.openPracticeItem(id, s, t).steps ?? [];
          return first?.kind === 'order' ? first.answer : [];
        },
        [skill, seed, tier] as const,
      );
      await waitDialogSettled(page);
      const box = page.locator('#dialog-content');
      // Every card one slot too far: a wrong answer, whatever the question.
      for (const card of [...answer.slice(1), ...answer.slice(0, 1)])
        await box.locator(`.kit-order__bank [data-tile="${card}"]`).tap();
      await box.locator('.kit-order__done').tap();
      await expect(box.locator('.feedback')).not.toBeEmpty();
      for (let hint = 0; hint < 3; hint++) await box.locator('.daily-hint').click({ force: true });
      await expect
        .poll(() => page.evaluate(() => !document.querySelector('button:active')))
        .toBe(true);
      await framesDrawn(page);
      const over = await box.evaluate((el) =>
        Math.max(
          ...[el, ...el.querySelectorAll('*')].map((e) =>
            /auto|scroll/.test(getComputedStyle(e).overflowY) ? e.scrollHeight - e.clientHeight : 0,
          ),
        ),
      );
      if (over > 1) faults.push(`${skill} ${size.width}x${size.height}: scrolls ${over} px`);
    }
  }
  expect(faults).toEqual([]);
});
