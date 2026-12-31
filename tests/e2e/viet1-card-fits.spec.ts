// The card of grade-1 Vietnamese at every window size: the longest real
// question of every kind, asked, hinted, answered wrong and right, with a
// voice, in both languages. No scroll, nothing covered, the speaker in
// sight, pictures and word buttons large.
import { type Page, test } from '@playwright/test';
import { setLanguage } from '../../src/i18n/i18n';
import { mulberry32 } from '../../src/learning/seeded-rng';
import { type VietItem, vietItemForStage } from '../../src/viet1/viet-generators';
import { renderVietPrompt } from '../../src/viet1/viet-strings';
import { VIET1_WRITTEN_STAGES } from '../../src/viet1/viet1-readiness';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { giveTheDeviceAVoice } from './spoken-questions';
import { textCoveredOnCard } from './text-covered-on-card';
import { GRADE1_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'sets its own window sizes');
});

const FRAMES = [
  [1194, 834],
  [834, 1194],
  [1180, 746],
  [1024, 694],
  [810, 1080],
  [744, 1133],
  [639, 1366],
  [981, 950],
  [795, 760],
  [782, 796],
  [748, 670],
  [704, 702],
  [962, 601],
  [1007, 601],
  [853, 533],
  [1133, 637],
  [1366, 1024],
  [844, 390],
  [740, 360],
  [667, 375],
  [667, 331],
  [812, 325],
  [693, 320],
  [640, 360],
  [568, 320],
  [412, 839],
  [390, 664],
  [375, 667],
  [375, 553],
  [360, 640],
  [320, 568],
  [360, 740],
  [430, 932],
] as const;

/** Every kind of question the written stages deal; without a Vietnamese voice none is by ear. */
const KINDS = [
  'build',
  'deed-true-false',
  'fill-initial',
  'fill-last',
  'fill-rhyme',
  'fill-word',
  'find-in-passage',
  'find-in-sentence',
  'find-initial',
  'find-rhyme',
  'find-tone',
  'fix-final',
  'fix-sentence',
  'fix-spelling',
  'listen-picture',
  'listen-sentence',
  'listen-word',
  'match',
  'match-halves',
  'match-job',
  'match-sentence',
  'order',
  'order-word',
  'passage-about',
  'passage-ending',
  'passage-events',
  'passage-gap',
  'passage-idea',
  'passage-pair',
  'passage-picture',
  'passage-question',
  'passage-true-false',
  'picture-sentence',
  'picture-word',
  'picture-word-tone',
  'proper-name',
  'right-deed',
  'sentence-picture',
  'sentence-true-false',
  'split',
  'true-false',
  'word-picture',
];
interface Question {
  skill: string;
  seed: number;
  tier: 1 | 2 | 3;
  /** How it is answered: the kind of its one step. */
  step: string;
}

/** How the sheets mark a card by its longest line to read: words, a sentence, a long text. */
const lengthOf = (lines: readonly string[]): string =>
  lines.some((line) => line.length > 24)
    ? 'long text'
    : lines.some((line) => line.split(/\s+/).length > 2)
      ? 'sentence'
      : 'words';

/**
 * The longest real question of each kind, found among the ones the game deals; a kind that
 * stands in larger letters with a short line than with a long one is measured with both. The cards
 * to put in order are measured three ways: the widest sentence of all, the longest single
 * card, and the four cards whose lengths differ the most — each squeezes the board in
 * its own way, and a card in its slot above is measured as well as in the bank below.
 */
function widestQuestions(language: 'vi' | 'en'): Question[] {
  setLanguage(language);
  const widest = new Map<string, { letters: number; question: Question }>();
  const orderBy = new Map<string, { score: number; letters: number; question: Question }>();
  const dealt = new Set<string>();
  for (const stage of VIET1_WRITTEN_STAGES)
    for (const tier of [1, 2, 3] as const)
      for (let seed = 1; seed <= 400; seed++) {
        const item = vietItemForStage(stage, mulberry32(seed), tier, { voice: language === 'vi' });
        const step = item.steps[0] as VietItem['steps'][number];
        const labels =
          step.kind === 'choice'
            ? step.options.filter((option) => !option.drawing).map((option) => option.label)
            : step.kind === 'match'
              ? step.left
              : step.kind === 'order'
                ? step.tiles
                : [];
        const story = renderVietPrompt(item.story);
        const printed = labels.map(renderVietPrompt);
        if (step.kind === 'verdict') printed.push(renderVietPrompt(step.statement));
        const letters = [story, ...printed].join('').length;
        const question = { skill: `viet1-stage${stage}`, seed, tier, step: step.kind };
        const word = story.includes(':') ? story.slice(story.lastIndexOf(':') + 1).trim() : '';
        const measured = `${item.kind}, ${lengthOf([word, ...(step.kind === 'order' ? [] : printed)])}`;
        dealt.add(item.kind);
        if (letters > (widest.get(measured)?.letters ?? 0))
          widest.set(measured, { letters, question });
        if (item.kind === 'order' && step.kind === 'order') {
          const lengths = step.tiles.map((tile) => renderVietPrompt(tile).length);
          const scores: [string, number][] = [['longest card', Math.max(...lengths)]];
          if (lengths.length === 4)
            scores.push(['four cards apart', Math.max(...lengths) - Math.min(...lengths)]);
          for (const [name, score] of scores) {
            const held = orderBy.get(name);
            if (!held || score > held.score || (score === held.score && letters > held.letters))
              orderBy.set(name, { score, letters, question });
          }
        }
      }
  setLanguage('vi');
  expect([...dealt].sort()).toEqual(
    KINDS.filter((kind) => language === 'vi' || !kind.startsWith('listen-')),
  );
  expect([...orderBy.keys()].sort()).toEqual(['four cards apart', 'longest card']);
  const questions = [...widest.values()].map((one) => one.question);
  for (const { question } of orderBy.values())
    if (
      !questions.some(
        (one) =>
          one.skill === question.skill && one.seed === question.seed && one.tier === question.tier,
      )
    )
      questions.push(question);
  return questions;
}

async function open(page: Page, language: 'vi' | 'en'): Promise<void> {
  await page.addInitScript((lang) => {
    Object.assign(globalThis, { __VIET1_READY__: true });
    let seed = 20261230;
    Math.random = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
    localStorage.setItem('math3d.settings', JSON.stringify({ lang }));
  }, language);
  await giveTheDeviceAVoice(page);
  await page.addInitScript(() => {
    const voice = (lang: string) => ({ lang, name: lang, localService: true });
    const device = globalThis as unknown as { __testSpeech: { getVoices(): unknown[] } };
    device.__testSpeech.getVoices = () => [voice('vi-VN'), voice('en-US')];
  });
  // The cards are measured inside the page, so what looks for covered text stands there too.
  await page.addInitScript(`globalThis.textCoveredOnCard = ${textCoveredOnCard};`);
  await openAs(page, GRADE1_NAME);
  expect(await page.evaluate(() => window.__game?.enterHomeLevel('viet1', 1))).toBe('entered');
  await expect(page.locator('.viet1-panel .kit-step')).toBeVisible();
}

function measure(page: Page, width: number, height: number, question: Question) {
  return page.evaluate(
    async ({ w, h, skill, seed, tier, step: kind }) => {
      const settle = () =>
        new Promise<void>((done) =>
          requestAnimationFrame(() => requestAnimationFrame(() => done())),
        );
      const sweep = (
        window as unknown as {
          __levelSweep: {
            present(
              s: string,
              seed: number,
              t: number,
            ): {
              kind: string;
              index?: number;
              answer?: boolean | number[];
              pairs?: number[];
            }[];
          };
        }
      ).__levelSweep;
      const faults: string[] = [];
      const exception =
        (w === 320 && h === 568) || (w === 568 && h === 320) || (w === 693 && h === 320);
      // Windows that only a browser's bars leave; the game opens from the home screen, without
      // them. A long text may scroll there, as in the exception windows, and nothing else may.
      const underBars =
        (w === 375 && h === 553) || (w === 667 && h === 331) || (w === 812 && h === 325);
      const look = (state: string) => {
        const panel = document.querySelector('.viet1-panel') as HTMLElement;
        const at = `${state}: `;
        const longText = panel.querySelector('[data-text]') !== null;
        const loose = exception || (underBars && longText);
        if (!loose && panel.scrollHeight > panel.clientHeight + 1)
          faults.push(`${at}scrolls ${panel.scrollHeight - panel.clientHeight} px`);
        if (w === 568 && h === 320 && panel.scrollHeight - panel.clientHeight > 40)
          faults.push(`${at}scrolls ${panel.scrollHeight - panel.clientHeight} px over 40`);
        const speaker = panel.querySelector('.kit-question-speaker') as HTMLElement | null;
        if (!speaker || speaker.offsetParent === null) faults.push(`${at}no speaker in sight`);
        const least = w > 700 && h > 559 ? 56 : 44;
        const buttons = [...panel.querySelectorAll<HTMLElement>('.kit-step button')].filter(
          (button) => button.offsetParent !== null,
        );
        const panelBox = panel.getBoundingClientRect();
        for (const button of buttons) {
          const box = button.getBoundingClientRect();
          if (box.height < least - 0.5 || box.width < 43.5)
            faults.push(
              `${at}"${button.textContent}" ${Math.round(box.width)} x ${Math.round(box.height)}`,
            );
          if (
            !loose &&
            (box.left < panelBox.left - 1 ||
              box.right > panelBox.right + 1 ||
              box.top < panelBox.top - 1 ||
              box.bottom > panelBox.bottom + 1)
          )
            faults.push(`${at}"${button.textContent}" outside the card`);
          const middle = document.elementFromPoint(
            box.left + box.width / 2,
            box.top + box.height / 2,
          );
          // Under a long text a button may wait below the edge of a card that scrolls.
          const below = loose && longText && box.top + box.height / 2 > panelBox.bottom;
          if (!below && middle !== button && !button.contains(middle))
            faults.push(`${at}"${button.textContent}" covered at its middle`);
        }
        // A card to put in order, in the bank or already in its slot above, is wide
        // enough for a finger: 56px on an iPad window, 44px on a phone. On an iPad
        // held sideways four slots stand in one row, full as well as empty, and the
        // board of sentences to match leaves the same room on its left as on its right.
        const leastTile = Math.min(w, h) >= 500 ? 56 : 44;
        for (const tile of panel.querySelectorAll<HTMLElement>(
          '.kit-order__tile:not(.viet1-build-card)',
        )) {
          if (tile.offsetParent === null) continue;
          const box = tile.getBoundingClientRect();
          if (box.width < leastTile - 0.5)
            faults.push(`${at}card "${tile.textContent}" ${Math.round(box.width)} px wide`);
        }
        const slots = [...panel.querySelectorAll<HTMLElement>('.kit-order__slot')];
        if (slots.length === 4 && w > 700 && h >= 560 && w > h) {
          const tops = slots.map((slot) => slot.getBoundingClientRect().top);
          if (Math.max(...tops) - Math.min(...tops) > 1)
            faults.push(`${at}four slots not in one row`);
        }
        const match = panel.querySelector('[data-sentence]')
          ? panel.querySelector<HTMLElement>('.kit-match')
          : null;
        if (match && w > 700 && h >= 721 && w > h) {
          const box = match.getBoundingClientRect();
          const left = box.left - panelBox.left;
          const right = panelBox.right - box.right;
          if (Math.abs(left - right) > 2)
            faults.push(
              `${at}matching board ${Math.round(left)} px from the left, ${Math.round(right)} from the right`,
            );
        }
        // Every line of letters stands inside its own button, or inside the card where
        // it belongs to no button: a word wider than its button is cut for the child.
        const walker = document.createTreeWalker(panel, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const text = node.textContent ?? '';
          const parent = node.parentElement;
          if (!/[\p{L}\p{N}]/u.test(text) || !parent) continue;
          if (parent.closest('.kit-match__pair-no, .kit-sr-only, svg')) continue;
          if (parent.offsetParent === null && getComputedStyle(parent).position !== 'fixed')
            continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          const button = parent.closest('button');
          const box = button ? button.getBoundingClientRect() : panelBox;
          for (const line of range.getClientRects()) {
            if (!line.width || !line.height) continue;
            const over = Math.max(
              box.left - line.left,
              line.right - box.right,
              button || !loose ? box.top - line.top : 0,
              button || !loose ? line.bottom - box.bottom : 0,
            );
            if (over > 1)
              faults.push(
                `${at}line "${text.trim().slice(0, 40)}" ${Math.round(over)} px outside its ${button ? 'button' : 'card'}`,
              );
          }
        }
        const apart = h <= 520 ? 4 : 8;
        for (let i = 0; i < buttons.length; i++)
          for (let j = i + 1; j < buttons.length; j++) {
            const a = (buttons[i] as HTMLElement).getBoundingClientRect();
            const b = (buttons[j] as HTMLElement).getBoundingClientRect();
            const dx = Math.max(b.left - a.right, a.left - b.right);
            const dy = Math.max(b.top - a.bottom, a.top - b.bottom);
            if (dx < 0 && dy < 0) faults.push(`${at}buttons overlap`);
            else if (Math.max(dx, dy) < apart - 0.5 && dx > -apart && dy > -apart)
              faults.push(`${at}buttons ${Math.round(Math.max(dx, dy))} px apart`);
          }
        // The hint button, the remark and the hint lie clear of the answers.
        for (const name of ['.numberfort-hint-button', '.feedback', '.numberfort-hint']) {
          const line = panel.querySelector<HTMLElement>(name);
          if (!line || line.offsetParent === null || !line.textContent?.trim()) continue;
          const box = line.getBoundingClientRect();
          for (const button of buttons) {
            const other = button.getBoundingClientRect();
            const inside =
              Math.min(box.right, other.right) - Math.max(box.left, other.left) > 1 &&
              Math.min(box.bottom, other.bottom) - Math.max(box.top, other.top) > 1;
            if (inside) faults.push(`${at}"${button.textContent}" lies on "${line.textContent}"`);
          }
        }
        // No line of text lies under another line, a card or an empty place.
        const { textCoveredOnCard } = globalThis as unknown as {
          textCoveredOnCard(): Record<string, number>;
        };
        for (const [what, pixels] of Object.entries(textCoveredOnCard()))
          faults.push(`${at}${what} ${pixels} px`);
        const scene = panel.querySelector('.numberfort-scene');
        if (scene) {
          const things = [...scene.querySelectorAll('text, image')];
          const big = w > 700 && h > 559;
          const leastPicture =
            things.length > 1 ? (big ? 60 : exception ? 30 : 40) : big ? 110 : 50;
          for (const thing of things) {
            const box = thing.getBoundingClientRect();
            if (box.width < leastPicture - 0.5)
              faults.push(`${at}picture ${Math.round(box.width)} px wide`);
          }
        }
        const rows = panel.querySelectorAll('.viet1-build-row');
        if (rows.length && (rows.length !== 3 || [...rows].some((r) => r.children.length !== 3)))
          faults.push(`${at}build rows ${[...rows].map((r) => r.children.length).join('/')}`);
        const sizeOf = (el: Element | null): number =>
          el ? Number.parseFloat(getComputedStyle(el).fontSize) : 0;
        const reading = Math.max(
          sizeOf(panel.querySelector('.viet1-word-line')),
          sizeOf(panel.querySelector('.kit-step__statement')),
        );
        const big = w > 700 && h > 559;
        const leastWord = big ? 28 : 22;
        // A sentence stands in smaller letters than a word, its matching cards smaller
        // still, and no button of such a card in letters larger than the sentence.
        const sentenceCard = panel.querySelector('[data-sentence]') !== null;
        // A passage of several sentences gives way a step further in low windows.
        const kind = panel.querySelector<HTMLElement>('[data-kind]')?.dataset.kind ?? '';
        const passageCard = kind.startsWith('passage-') || kind === 'find-in-passage';
        const lowest = h <= 345 || w <= 320;
        const leastSentence = passageCard
          ? lowest
            ? 16
            : big
              ? h < 760
                ? 24
                : 28
              : 20
          : h <= 345
            ? 18
            : big
              ? 28
              : 20;
        const leastMatchSentence = h <= 345 ? 18 : big ? 26 : 18;
        // Words joined to words stand in one size however short they are, both columns alike.
        const joinsWords = kind === 'match-halves' || kind === 'match-job';
        const leastJoined = big ? 26 : w < h ? 20 : 18;
        const sentences = [
          ...panel.querySelectorAll<HTMLElement>('.viet1-word-line, .kit-step__statement'),
        ].filter((line) => (line.textContent ?? '').trim().split(/\s+/).length > 2);
        for (const line of sentences)
          if (sizeOf(line) < leastSentence - 0.5) faults.push(`${at}sentence ${sizeOf(line)}px`);
        // The sentence to read is never in smaller letters than the command above it.
        const command = sizeOf(panel.querySelector('.kit-step-card__story'));
        for (const line of sentences)
          if (command && sizeOf(line) < command - 0.5)
            faults.push(`${at}sentence ${sizeOf(line)}px under the command ${command}px`);
        const matchLeft = panel.querySelector<HTMLElement>('.kit-match__left');
        const sentenceSize = Math.max(
          0,
          ...sentences.map(sizeOf),
          sentenceCard && matchLeft ? sizeOf(matchLeft) : 0,
        );
        for (const card of panel.querySelectorAll<HTMLElement>('.kit-match__left')) {
          const least = joinsWords ? leastJoined : sentenceCard ? leastMatchSentence : leastWord;
          if (sizeOf(card) < least - 0.5) faults.push(`${at}match card ${sizeOf(card)}px`);
        }
        const leastThing = big ? 56 : 40;
        for (const card of panel.querySelectorAll<HTMLElement>('.kit-match__right')) {
          // Joining words to words: the right card is letters, measured as the left.
          const letters = /\p{L}/u.test(card.textContent ?? '');
          const least = letters ? (joinsWords ? leastJoined : leastMatchSentence) : leastThing;
          if (sizeOf(card) < least - 0.5)
            faults.push(`${at}match ${letters ? 'card' : 'picture'} ${sizeOf(card)}px`);
        }
        const answerButtons = sentenceCard
          ? '.kit-choices button, .kit-verdict button'
          : '.kit-choices button';
        const textButton =
          passageCard || ['picture-sentence', 'right-deed', 'proper-name'].includes(kind);
        for (const button of panel.querySelectorAll<HTMLElement>(answerButtons)) {
          if (button.querySelector('svg')) continue;
          const size = sizeOf(button);
          // A whole sentence on a button stands in text letters, a step under the
          // sentence to read: 24px on an iPad, 20 on a phone, 18 held sideways.
          const least = textButton
            ? passageCard && lowest
              ? 16
              : big
                ? 24
                : h <= 520
                  ? 18
                  : 20
            : sentenceCard
              ? leastSentence
              : leastWord;
          if (size < least - 0.5) faults.push(`${at}word button ${size}px`);
          const limit = sentenceCard ? sentenceSize : reading;
          if (limit && size > limit + 0.5) faults.push(`${at}word button larger than the word`);
        }
        return buttons.map((button) => {
          const box = button.getBoundingClientRect();
          return [box.left, box.top];
        });
      };
      const steps = sweep.present(skill, seed, tier);
      const step = steps[0] as { kind: string; index?: number; answer?: boolean | number[] };
      if (step.kind !== kind) faults.push(`a ${step.kind} question, not ${kind}`);
      await settle();
      const before = look('asked');
      const hint = document.querySelector('.numberfort-hint-button') as HTMLElement;
      hint.click();
      hint.click();
      hint.click();
      await settle();
      const after = look('hinted');
      const longText = document.querySelector('.viet1-panel [data-text]') !== null;
      if (!exception && !(underBars && longText))
        for (let i = 0; i < Math.min(before.length, after.length); i++) {
          const moved = Math.hypot(
            (after[i]?.[0] ?? 0) - (before[i]?.[0] ?? 0),
            (after[i]?.[1] ?? 0) - (before[i]?.[1] ?? 0),
          );
          if (moved > 3) faults.push(`button ${i} moved ${Math.round(moved)} px`);
        }
      const buttons = [...document.querySelectorAll<HTMLElement>('.viet1-panel .kit-step button')];
      const wrong =
        step.kind === 'choice'
          ? ((step.index ?? 0) + 1) % buttons.length
          : step.kind === 'verdict' && !step.answer
            ? 0
            : 1;
      buttons[wrong]?.click();
      await settle();
      look('wrong');
      const right =
        step.kind === 'choice'
          ? (step.index ?? 0)
          : step.kind === 'verdict'
            ? step.answer
              ? 0
              : 1
            : -1;
      if (right >= 0) {
        buttons[right]?.click();
        await settle();
        look('right');
      }
      // Cards to put in order, to build from and to match: all of it wrong, then all of it right.
      if (step.kind === 'order' || step.kind === 'match') {
        for (const right of [false, true]) {
          const again = sweep.present(skill, seed, tier)[0];
          await settle();
          const panel = document.querySelector('.viet1-panel') as HTMLElement;
          const tap = (selector: string) => panel.querySelector<HTMLElement>(selector)?.click();
          if (again?.pairs) {
            const pairs = again.pairs;
            const pictures = [...panel.querySelectorAll<HTMLElement>('.kit-match__right')];
            [...panel.querySelectorAll<HTMLElement>('.kit-match__left')].forEach((card, at) => {
              card.click();
              pictures[pairs[right ? at : (at + 1) % pairs.length] as number]?.click();
            });
            tap('.kit-match__done');
          } else {
            const answer = again?.answer as number[];
            const built = panel.querySelector('.viet1-build') !== null;
            // The next card of each row, or the sentence the wrong way round.
            const wrongCards = built
              ? answer.map((card, row) => row * 3 + ((card + 1) % 3))
              : [...answer].reverse();
            for (const card of right ? answer : wrongCards)
              tap(`.kit-order__tile[data-tile="${card}"]`);
            tap('.kit-order__done');
          }
          await settle();
          const solved = panel.querySelector('.kit-step--done') !== null;
          if (solved !== right) faults.push(`all ${right ? 'right' : 'wrong'}: solved ${solved}`);
          look(right ? 'all right' : 'all wrong');
        }
      }
      return faults;
    },
    { w: width, h: height, ...question },
  );
}

for (const language of ['vi', 'en'] as const)
  for (let group = 0; group < 9; group++)
    test(`the Vietnamese card fits, ${language}, group ${group + 1}`, async ({ page }) => {
      const questions = widestQuestions(language);
      await open(page, language);
      for (const [width, height] of FRAMES.filter((_, at) => at % 9 === group)) {
        await page.setViewportSize({ width, height });
        for (const question of questions) {
          const faults = await measure(page, width, height, question);
          expect
            .soft(faults, `${language} ${width}x${height} ${JSON.stringify(question)}`)
            .toEqual([]);
        }
      }
    });
