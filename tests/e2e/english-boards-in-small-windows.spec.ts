// Every English board in windows no layout was made for: an 8-inch tablet held sideways, and what an
// iPad leaves the game beside another app. Phones and whole iPads: english-safari-frames.spec.ts.
// Boards scrolled there by up to 200 px, a hint pushed the check button below the edge, and pictures
// lay under it. Each board is looked at as asked, with its hints open, after a wrong answer and once
// answered. The cards around it stand apart, and so does the notice that takes the place of VLM's
// words for four seconds.
import { type Locator, type Page, test } from '@playwright/test';
import type { EnglishScriptSlot } from '../../src/english/english-types';
import { kindTraits } from '../../src/ui/english/english-kind-traits';
import { answerBoardWrong } from './english-board-answered-wrong';
import { overlapFaults } from './english-overlap-measure';
import { askInLevelPanel, enterLookLevel, pinDraws } from './english-run-in-level-panel';
import { answerRight } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { startScript } from './look-wb-number-pictures-helpers';
import { currentAnswer } from './look-wb-variants-helpers';
import { answerWorkbookRight } from './phone-landscape-tap-checks';
import { openLevel } from './phone-sideways-panel-faults';
import { type Press, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'the frames are set by the test itself');
});

const WINDOWS = [
  // An 8-inch tablet with the game installed, and in Chrome.
  { width: 853, height: 533 },
  { width: 962, height: 601 },
  // Two thirds of an iPad mini, of an 11-inch and of a 13-inch iPad.
  { width: 748, height: 670 },
  { width: 795, height: 760 },
  { width: 981, height: 950 },
  // With the game installed, with and without a status bar above it: two 11-inch ones, a 10-inch one.
  { width: 782, height: 820 },
  { width: 782, height: 796 },
  { width: 795, height: 810 },
  { width: 750, height: 790 },
];
/** Where the buttons are pressed; the windows above are only looked at. */
const PRESSED_IN = { width: 1194, height: 834 };

/** Takes the run out of the test's own box into the level's panel, as `askInLevelPanel` does. */
const moveIntoPanel = (page: Page): Promise<void> =>
  page.evaluate(() => {
    const run = document.querySelector<HTMLElement>('#english-test-run');
    if (!run) throw new Error('no run');
    for (const panel of document.querySelectorAll('.level-layer .look-panel')) panel.remove();
    run.className = 'look-panel glass english-panel--asking';
    run.style.cssText = 'z-index: 10000';
    document.querySelector('.level-layer')?.append(run);
  });

/** `askInLevelPanel` always draws a story of three pictures: this asks the first one of four. */
async function askStoryOfFour(page: Page): Promise<void> {
  for (let seed = 1; seed <= 40; seed += 1) {
    await startScript(page, 1, seed, 12);
    if ((await page.locator('.english-np-picture').count()) === 4) return moveIntoPanel(page);
    await page.evaluate(() => window.__game?.island.abort());
  }
  throw new Error('no story of four pictures');
}

/** First sounds with two pictures the game draws itself: those stand higher than an emoji. */
async function askDrawnSounds(page: Page): Promise<void> {
  await page.evaluate(() =>
    window.__game?.island.startScript(
      'cec',
      [{ skillId: 'en-initial-sound-match', kind: 'same-initial-sound' }],
      4,
      13,
    ),
  );
  await expect(page.locator('.english-initial-sound-grid img')).toHaveCount(2);
  await moveIntoPanel(page);
}

type Board = [slot: EnglishScriptSlot, ask: (page: Page) => Promise<void>];
const board = (stage: number, skillId: string, kind: string, more = {}, ask?: Board[1]): Board => {
  const slot = { skillId, kind, ...more } as EnglishScriptSlot;
  return [slot, ask ?? ((page) => askInLevelPanel(page, [slot], stage))];
};
const GROUPS: Record<string, Board[]> = {
  'words and letters': [
    board(1, 'en-words-a-d', 'listen-pick-picture'),
    board(1, 'en-words-a-d', 'match-pairs'),
    board(1, 'en-letters-a-d', 'letter-pick'),
    board(1, 'en-trace-lower', 'trace-letter'),
    board(13, 'en-initial-sound-match', 'same-initial-sound'),
    board(13, 'en-initial-sound-match', 'same-initial-sound', {}, askDrawnSounds),
  ],
  sentences: [
    board(1, 'en-pattern-i-like', 'order-words'),
    board(1, 'en-look-u1-pattern', 'fill-pattern'),
    board(3, 'en-look-u2-pattern', 'fill-pattern', { pictureFill: true }),
    board(1, 'en-listen-sentence', 'listen-choose-sentence'),
    board(15, 'en-look-read-answer', 'read-and-answer'),
  ],
  'workbook pictures': [
    board(1, 'en-lwb-true-false', 'true-false'),
    board(1, 'en-lwb-true-false', 'true-false', { trueFalseLayout: 'row' }),
    board(6, 'en-lwb-picture-order', 'number-pictures'),
    board(12, 'en-lwb-picture-order', 'number-pictures', {}, askStoryOfFour),
    board(2, 'en-lwb-place-sticker', 'place-sticker'),
    board(2, 'en-lwb-color-by-text', 'color-by-text'),
  ],
  'workbook words': [
    board(13, 'en-lwb-word-search', 'word-search'),
    board(2, 'en-lwb-sentence-builder', 'sentence-builder'),
    board(4, 'en-lwb-case-pair', 'case-pair'),
    board(9, 'en-lwb-spell', 'order-words'),
    board(12, 'en-lwb-sentence-match', 'match-pairs'),
  ],
};

/** Runs in the page. What a child cannot see, read or hit; `answered` once the way on is there. */
function faultsInPage(answered: boolean): string[] {
  const run = document.querySelector('.english-run') as HTMLElement;
  const item = run.querySelector('.english-run__item') as HTMLElement;
  const faults: string[] = [];
  const boxes = { panel: run.parentElement as HTMLElement, run, item } as Record<string, Element>;
  // A board may keep a box of its own that cuts off what is too wide for it: the letter grid does.
  for (const box of item.querySelectorAll('*'))
    if (/auto|scroll/.test(getComputedStyle(box).overflow)) boxes[box.className] = box;
  for (const [name, box] of Object.entries(boxes)) {
    const down = box.scrollHeight - box.clientHeight;
    const across = box.scrollWidth - box.clientWidth;
    if (down > 1) faults.push(`the ${name} scrolls ${down} px`);
    if (across > 1) faults.push(`the ${name} scrolls ${across} px sideways`);
  }
  const shown = [...run.querySelectorAll<HTMLElement>('*')].filter(
    (el) => el.checkVisibility() && el.getBoundingClientRect().width > 0,
  );
  for (const el of shown) {
    const box = el.getBoundingClientRect();
    const words = [...el.childNodes].some((node) => node.nodeType === 3 && node.nodeValue?.trim());
    const name = `${el.className} "${(el.textContent ?? '').trim().slice(0, 20)}"`;
    if (words && Number.parseFloat(getComputedStyle(el).fontSize) < 13)
      faults.push(`${name} under 13 px`);
    if (el.matches('button:not(:disabled)') && Math.min(box.width, box.height) < 43.5)
      faults.push(`${name} ${Math.round(box.width)}x${Math.round(box.height)}`);
    if ((words || el.matches('button')) && (box.bottom > innerHeight + 1 || box.top < -1))
      faults.push(`${name} off the screen`);
  }
  const seen = (selector: string) => shown.some((el) => el.matches(selector));
  // Right or wrong is asked without hints: there the button is switched off by the game.
  const hints = run.querySelector<HTMLElement>('.english-hint')?.hidden === false;
  const asks = answered ? ['.english-next'] : ['.english-cue', ...(hints ? ['.english-hint'] : [])];
  for (const part of asks) if (!seen(part)) faults.push(`${part} not in sight`);
  return faults;
}

/** Whether `button` is there to be pressed. One that has come up under the last tap rests a moment. */
async function canBePressed(button: Locator): Promise<boolean> {
  if (!(await button.isVisible())) return false;
  return expect(button)
    .toBeEnabled({ timeout: 2_000 })
    .then(
      () => true,
      () => false,
    );
}

async function answer(page: Page, press: Press): Promise<void> {
  const root = page.locator('#english-test-run');
  const right = await currentAnswer(page);
  if (right?.kind === 'word-search')
    for (const { from, to } of right.words)
      for (const cell of [from, to]) await press(root.locator(`[data-cell="${cell}"]`));
  else if (right?.kind === 'sentence-builder') {
    const tiles = root.locator('.english-bank .english-tile:not([disabled])');
    for (const card of right.cards) await press(tiles.getByText(card, { exact: true }).first());
    await press(root.locator('.english-sb-check'));
  } else if (await root.locator('[data-kind="same-initial-sound"], .trace-pad').count())
    await answerRight(page, true);
  else if (
    right?.kind === 'listen-pick-picture' ||
    right?.kind === 'letter-pick' ||
    right?.kind === 'listen-choose-sentence' ||
    right?.kind === 'read-and-answer'
  )
    await answerRight(page, true);
  else await answerWorkbookRight(page, root, press);
  await expect(root.locator('.english-next')).toBeVisible();
}

for (const lang of ['vi', 'en'])
  for (const [name, boards] of Object.entries(GROUPS))
    test(`${name}: every board fits small and shared windows (${lang})`, async ({ page }, info) => {
      const press = presser(info);
      await pinDraws(page);
      await page.addInitScript(
        (chosen) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: chosen })),
        lang,
      );
      await enterLookLevel(page, press, 15);
      page.setDefaultTimeout(15_000);
      const wrong: string[] = [];
      for (const [slot, askIt] of boards) {
        const look = async (state: string) => {
          for (const size of WINDOWS) {
            await page.setViewportSize(size);
            const faults = [
              ...(await page.evaluate(faultsInPage, /^answered(?! wrong)/.test(state))),
              ...(await overlapFaults(page)),
            ];
            for (const fault of faults)
              wrong.push(`${size.width}x${size.height} ${slot.kind} ${state}: ${fault}`);
          }
          await page.setViewportSize(PRESSED_IN);
        };
        const ask = async () => {
          await page.setViewportSize(PRESSED_IN);
          await askIt(page);
          await expect(page.locator(`.english-widget[data-kind="${slot.kind}"]`)).toBeVisible();
        };
        await ask();
        await look('asked');
        const hint = page.locator('.english-hint');
        const next = page.locator('.english-next');
        let opened = 0;
        for (let rung = 1; rung <= 3; rung += 1)
          if (await canBePressed(hint)) {
            await press(hint);
            opened += 1;
          }
        // Where any miss costs the coins the game gives no hints.
        const helped = !kindTraits(slot.kind).anyMissPaysNothing;
        expect(opened > 0, `${slot.kind}: a hint opened`).toBe(helped);
        await look((await next.isVisible()) ? 'answered by its hints' : 'with its hints');
        // A hint may have joined a pair or taken an answer away: the same question once more.
        await ask();
        if (await answerBoardWrong(page, page.locator('#english-test-run'), press)) {
          await expect(page.locator('.english-feedback'), `${slot.kind}: wrong`).not.toBeEmpty();
          await expect(next, `${slot.kind}: still to be answered`).toBeHidden();
          await look('answered wrong');
          await ask();
        } else expect(slot.kind, 'answered wrong').toBe('trace-letter');
        await answer(page, press);
        await look('answered');
      }
      expect(wrong.slice(0, 20), `${wrong.length} faults`).toEqual([]);
    });

/** Runs in the page. Which cards of the level lie on each other, with a notice up and without. */
async function cardsInPage(words: string): Promise<string[]> {
  const notice = document.querySelector('#toast') as HTMLElement;
  const CARDS = {
    leave: '.level-leave',
    zoom: '.level-zoom',
    words: ':is(.island-guide, .look-guide)',
    question: '.english-panel--asking',
    notice: '#toast',
  };
  const faults = new Set<string>();
  for (const said of ['', words]) {
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    // After the wait: a notice of the game's own may have taken itself away meanwhile.
    notice.textContent = said;
    notice.hidden = said === '';
    notice.style.animation = 'none';
    const boxes = Object.entries(CARDS).flatMap(([name, selector]) => {
      const card = document.querySelector<HTMLElement>(selector);
      if (!card?.checkVisibility({ visibilityProperty: true })) return [];
      return [{ name, box: card.getBoundingClientRect() }];
    });
    const names = boxes.map(({ name }) => name);
    for (const name of ['question', ...(said ? ['notice'] : ['leave', 'zoom', 'words'])])
      if (!names.includes(name)) faults.add(`${name} not in sight`);
    for (const [index, a] of boxes.entries()) {
      if (a.box.left < 0 || a.box.top < 0 || a.box.right > innerWidth || a.box.bottom > innerHeight)
        faults.add(`${a.name} outside the screen`);
      for (const b of boxes.slice(index + 1)) {
        const across = Math.min(a.box.right, b.box.right) - Math.max(a.box.left, b.box.left);
        const down = Math.min(a.box.bottom, b.box.bottom) - Math.max(a.box.top, b.box.top);
        if (across > 1 && down > 1)
          faults.add(`${a.name} on ${b.name} ${Math.round(across)}x${Math.round(down)}`);
      }
    }
  }
  return [...faults];
}

const NOTICE = 'Hôm nay bạn đã chơi phần này nhiều lần rồi. Lần này chơi để ôn, không có xu nhé.';

for (const level of ['island', 'look'])
  test(`${level}: the cards and a notice stand apart in small and shared windows`, async ({
    page,
  }) => {
    await openLevel(page, level, 'vi');
    await expect(page.locator('.english-panel--asking .english-widget')).toBeVisible();
    const wrong: string[] = [];
    for (const size of [...WINDOWS, { width: 853, height: 560 }, { width: 900, height: 700 }]) {
      await page.setViewportSize(size);
      await page.waitForTimeout(400);
      for (const fault of await page.evaluate(cardsInPage, NOTICE))
        wrong.push(`${size.width}x${size.height}: ${fault}`);
    }
    expect(wrong).toEqual([]);
  });
