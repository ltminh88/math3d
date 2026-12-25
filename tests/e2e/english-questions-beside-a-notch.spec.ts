// An iPhone with a notch, held sideways while Safari shows its bars, leaves a question less room
// than any other phone: the notch takes 47 to 62 px on either side and the home indicator 21 px
// below. The questions that ask for the most room must show whole there, as asked, after a wrong
// try and solved, and the button that checks an answer has to be in sight as soon as it can be
// pressed. (It was cut at its foot, or lay below the tiles, by 3 to 39 px.)
import { type Page, test } from '@playwright/test';
import type { EnglishScriptSlot } from '../../src/english/english-types';
import { enterLookLevel, pinDraws } from './english-run-in-level-panel';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { presser } from './two-profiles-stand-in';

test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'phone frames, once');
});

/** What the strips take on a side and below, as each phone reports them. */
const FRAMES = [
  { width: 812, height: 325, side: 50, below: 21 },
  { width: 844, height: 340, side: 47, below: 21 },
  { width: 874, height: 352, side: 62, below: 21 },
  { width: 932, height: 380, side: 59, below: 21 },
] as const;

interface Asked {
  slot: EnglishScriptSlot;
  stage: number;
}
const ofWorkbook = (
  skillId: EnglishScriptSlot['skillId'],
  kind: EnglishScriptSlot['kind'],
  stages: readonly number[],
): Asked[] => stages.map((stage) => ({ slot: { skillId, kind }, stage }));

/** Of each kind the stages whose question was the highest when all of them were measured. */
const GROUPS: Record<string, Asked[]> = {
  'words and letters to put in order': [
    ...(['en-look-u2-pattern', 'en-look-u4-pattern', 'en-look-u11-pattern'] as const).map(
      (skillId): Asked => ({ slot: { skillId, kind: 'order-words' }, stage: 18 }),
    ),
    ...ofWorkbook('en-lwb-spell', 'order-words', [1, 8, 10, 14]),
    ...ofWorkbook('en-lwb-sentence-builder', 'sentence-builder', [3, 7, 12]),
  ],
  'boards with a check button': [
    ...ofWorkbook('en-lwb-place-sticker', 'place-sticker', [3, 4, 5, 13]),
    ...ofWorkbook('en-lwb-case-pair', 'case-pair', [4, 12]),
    ...ofWorkbook('en-lwb-picture-order', 'number-pictures', [12, 13, 14]),
  ],
  'answers to choose': [
    ...ofWorkbook('en-lwb-sentence-match', 'match-pairs', [2, 7, 12, 18]),
    ...ofWorkbook('en-lwb-true-false', 'true-false', [1, 10, 11]),
    ...ofWorkbook('en-look-read-answer', 'read-and-answer', [2, 3, 12, 15]),
  ],
};

/** Plays one question in the level's panel; what does not fit, in words. */
async function faultsOf(page: Page, asked: Asked): Promise<string[]> {
  return page.evaluate(async ({ slot, stage }) => {
    const faults: string[] = [];
    const name = `${slot.kind} (${slot.skillId}, stage ${stage})`;
    const until = async (what: string, done: () => boolean) => {
      for (let i = 0; i < 400; i++) {
        if (done()) return;
        await new Promise((resolve) => setTimeout(resolve, 5));
      }
      throw new Error(`${name}: ${what} never came`);
    };
    for (const last of document.querySelectorAll('#english-test-run')) last.remove();
    window.__game?.island.startWorkbookScript([slot], 3, stage);
    await until(
      'the question',
      () => document.querySelector('#english-test-run .english-widget') !== null,
    );
    const panel = document.getElementById('english-test-run') as HTMLElement;
    const layer = document.querySelector('.level-layer') as HTMLElement;
    for (const other of layer.querySelectorAll('.look-panel')) if (other !== panel) other.remove();
    panel.className = 'look-panel glass english-panel--asking';
    panel.style.cssText = 'z-index: 10000';
    layer.appendChild(panel);
    await document.fonts.ready;

    const item = panel.querySelector('.english-run__item') as HTMLElement;
    const next = panel.querySelector('.english-next') as HTMLElement;
    const remark = panel.querySelector('.english-feedback') as HTMLElement;
    const all = (selector: string) => [...panel.querySelectorAll<HTMLButtonElement>(selector)];
    const press = (button: HTMLButtonElement | undefined) => {
      if (!button || button.disabled) throw new Error(`${name}: nothing to press`);
      button.click();
    };
    const look = (state: string) => {
      const over = item.scrollHeight - item.clientHeight;
      // The builder's cards may scroll inside the board until all of them are placed.
      if (over > 1 && (slot.kind !== 'sentence-builder' || state === 'solved'))
        faults.push(`${name}, ${state}: ${over}px too high`);
      for (const check of all('.english-check')) {
        const cut = check.getBoundingClientRect().bottom - item.getBoundingClientRect().bottom;
        if (!check.disabled && check.checkVisibility() && cut > 1)
          faults.push(`${name}, ${state}: ${Math.round(cut)}px of the check button out of sight`);
      }
    };
    /** Makes a choice; on a board with a check button it has to be in sight before it is pressed. */
    const answer = (choose: () => void, state: string) => {
      choose();
      const [check] = all('.english-check');
      if (!check) return;
      look(state);
      press(check);
    };
    const place = (words: readonly string[]) => {
      for (const placed of all('.english-slot .english-tile')) placed.click();
      for (const word of words)
        press(all('.english-bank .english-tile').find((tile) => tile.textContent?.trim() === word));
    };
    const number = (order: readonly number[]) => {
      for (const numbered of all('.english-np-picture.numbered')) numbered.click();
      for (const i of order) press(all(`.english-np-picture[data-picture-index="${i}"]`)[0]);
    };
    const join = (word: string, picture: string) => {
      press(all('.english-pair-word').find((b) => b.textContent?.trim() === word));
      press(all('.english-pair-picture').find((b) => b.getAttribute('aria-label') === picture));
    };

    const right = window.__game?.island.currentAnswer();
    let wrong: () => void;
    let good: () => void;
    if (right?.kind === 'order-words') {
      wrong = () => place([...right.words].reverse());
      good = () => place(right.words);
    } else if (right?.kind === 'sentence-builder') {
      wrong = () => place([...right.cards].reverse());
      good = () => place(right.cards);
    } else if (right?.kind === 'number-pictures') {
      wrong = () => number([...right.order].reverse());
      good = () => number(right.order);
    } else if (right?.kind === 'place-sticker') {
      const stick = (at: number) => {
        const [sticker] = all(`.english-ps-sticker[data-sticker-index="${right.sticker}"]`);
        // Pressed a second time it would be put back.
        if (!sticker?.classList.contains('selected')) press(sticker);
        press(all(`.english-ps-place[data-place-index="${at}"]`)[0]);
      };
      wrong = () => stick(right.place === 0 ? 1 : 0);
      good = () => stick(right.place);
    } else if (right?.kind === 'case-pair') {
      wrong = () => press(all('.english-cp-option')[right.index === 0 ? 1 : 0]);
      good = () => press(all('.english-cp-option')[right.index]);
    } else if (right?.kind === 'match-pairs') {
      const [first, second] = right.pairs;
      wrong = () => join(first?.word ?? '', second?.word ?? '');
      good = () => {
        for (const { word } of right.pairs) join(word, word);
      };
    } else if (right?.kind === 'true-false') {
      wrong = () => press(all(`.english-tf-choice[data-tf="${!right.value}"]`)[0]);
      good = () => press(all(`.english-tf-choice[data-tf="${right.value}"]`)[0]);
    } else if (right?.kind === 'read-and-answer') {
      wrong = () => press(all('.english-choice')[right.index === 0 ? 1 : 0]);
      good = () => press(all('.english-choice')[right.index]);
    } else throw new Error(`${name}: another kind was asked`);

    look('as asked');
    answer(wrong, 'before it is checked');
    await until('the remark', () => remark.textContent !== '');
    look('after a wrong try');
    answer(good, 'before it is checked again');
    await until('the next button', () => !next.hidden);
    look('solved');
    return faults;
  }, asked);
}

for (const [group, questions] of Object.entries(GROUPS))
  test(`beside a notch: ${group}`, async ({ page }, info) => {
    await pinDraws(page);
    await enterLookLevel(page, presser(info), 16);
    const cdp = await page.context().newCDPSession(page);
    const faults: string[] = [];
    for (const { width, height, side, below } of FRAMES) {
      await page.setViewportSize({ width, height });
      await cdp.send('Emulation.setSafeAreaInsetsOverride', {
        insets: { left: side, right: side, bottom: below },
      });
      for (const question of questions)
        for (const fault of await faultsOf(page, question))
          faults.push(`${width}x${height}: ${fault}`);
    }
    expect(faults).toEqual([]);
  });
