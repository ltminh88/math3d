// Block 3 solved from what the child sees: the story, the picture, the buttons and the
// words of a number read in Vietnamese, never the generator's own bookkeeping. Each
// question of 200 seeds at each of the three tiers is answered here by hand-written rules
// and compared with the answer the game marks right. The hints are checked against a
// hand-written table, both ways: every form of question carries its own two hints, and
// every row of the table is met in the sweep.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import type { Grade1Item } from '../grade1-item';
import { renderGrade1Prompt } from '../grade1-words';
import { TO_ONE_HUNDRED_GENERATORS } from './to-one-hundred-generators';

/** The two hints of each form of question, written out by hand. */
const HINTS: Readonly<Record<string, readonly [string, string]>> = {
  sticks: ['lookBundleFirst', 'planCountOnSticks'],
  tenAndOnes: ['lookBundleFirst', 'planCountOnSticks'],
  tenAndMissing: ['lookBundleIsTen', 'planCountLooseOnly'],
  countThings: ['lookTouchEach', 'planLastNumber'],
  tensPictured: ['lookBundles', 'planTensFirst'],
  onesPictured: ['lookLooseSticks', 'planOnesAfter'],
  tensAlone: ['lookNumberInQuestion', 'lookFirstDigit'],
  onesAlone: ['lookNumberInQuestion', 'lookSecondDigit'],
  readTeen: ['lookWordsSlowly', 'planTeenWord'],
  readRoundTen: ['lookWordsSlowly', 'planRoundTenWord'],
  readOther: ['lookWordsSlowly', 'planTensWordFirst'],
  compare: ['lookTensDigit', 'planTensDecide'],
  biggestSmallest: ['lookTensDigit', 'planTensDecide'],
  orderUp: ['lookSmallestCard', 'planOrderCards'],
  orderDown: ['lookBiggestCard', 'planOrderCardsDown'],
  blankCell: ['lookNeighbours', 'planChartWalk'],
};

const seen = new Set<string>();
let readNumbers = 0;
let trickyEndings = 0;
let swappedButtons = 0;

function check(condition: boolean, what: string, item: Grade1Item): void {
  if (!condition) throw new Error(`${what}: ${JSON.stringify(item)}`);
}

function choiceIs(item: Grade1Item, solvedId: string): void {
  const step = item.steps[0];
  check(step?.kind === 'choice', 'a choice step', item);
  if (step?.kind !== 'choice') return;
  const right = step.options.filter((option) => option.correct);
  check(right.length === 1, 'exactly one right button', item);
  check(right[0]?.id === solvedId, `right button is ${solvedId}`, item);
  check(
    new Set(step.options.map((option) => option.id)).size === step.options.length,
    'no button twice',
    item,
  );
}

function numberIs(item: Grade1Item, step: number, solved: number): void {
  const one = item.steps[step];
  check(one?.kind === 'number', 'a number step', item);
  if (one?.kind === 'number') check(one.answer === solved, `answer is ${solved}`, item);
}

function hintsAre(item: Grade1Item, form: string, step = 0): void {
  seen.add(form);
  const want = HINTS[form];
  check(want !== undefined, `form ${form} is in the hint table`, item);
  const got = item.hints[step]?.map((hint) => hint.key);
  check(JSON.stringify(got) === JSON.stringify(want), `hints of ${form}`, item);
}

const param = (item: Grade1Item, name: string): number => Number(item.story.params?.[name]);

/** The words of a two-digit number as the child reads them, parsed back by hand. */
function numberInWords(words: string, item: Grade1Item): number {
  const ones: Readonly<Record<string, number>> = {
    một: 1,
    mốt: 1,
    hai: 2,
    ba: 3,
    bốn: 4,
    tư: 4,
    năm: 5,
    lăm: 5,
    sáu: 6,
    bảy: 7,
    tám: 8,
    chín: 9,
  };
  const parts = words.trim().toLowerCase().split(/\s+/);
  if (words.trim().toLowerCase() === 'một trăm') return 100;
  if (parts.length === 1 && ones[parts[0] ?? ''] !== undefined)
    return ones[parts[0] as string] as number;
  if (parts[0] === 'mười') return 10 + (parts[1] ? (ones[parts[1]] ?? -1) : 0);
  const tens = ones[parts[0] ?? ''];
  check(tens !== undefined && parts[1] === 'mươi', `words read as tens: ${words}`, item);
  return (tens ?? 0) * 10 + (parts[2] ? (ones[parts[2]] ?? -1) : 0);
}

/** The number whose words stand in quotes in the story. */
function quotedNumber(item: Grade1Item): number {
  const story = renderGrade1Prompt(item.story);
  const quoted = story.match(/“([^”]+)”/)?.[1];
  check(quoted !== undefined, `words in quotes: ${story}`, item);
  return numberInWords(quoted ?? '', item);
}

function bundlesAre(item: Grade1Item, tens: number, ones: number, looseApart: boolean): void {
  const scene = item.scene;
  check(scene?.kind === 'g1-bundles', 'bundles and loose sticks', item);
  if (scene?.kind !== 'g1-bundles') return;
  check(scene.tens === tens && scene.ones === ones, 'the picture holds the number', item);
  check((scene.looseApart === true) === looseApart, 'loose sticks counted apart or on', item);
}

function solveToTwenty(item: Grade1Item): void {
  const key = item.story.key;
  if (key === 'howManySticks' || key === 'tenAndOnes' || key === 'onesAndTen') {
    const scene = item.scene;
    check(scene?.kind === 'g1-bundles' && scene.tens === 1, 'one bundle', item);
    if (scene?.kind !== 'g1-bundles') return;
    check(scene.ones >= 1 && scene.ones <= 9, 'loose sticks beside it', item);
    if (key !== 'howManySticks') check(param(item, 'ones') === scene.ones, 'the sum shown', item);
    bundlesAre(item, 1, scene.ones, false);
    numberIs(item, 0, 10 + scene.ones);
    hintsAre(item, key === 'howManySticks' ? 'sticks' : 'tenAndOnes');
    return;
  }
  if (key === 'tenAndMissing') {
    const total = param(item, 'total');
    check(item.tier === 3, 'the missing part at the top tier', item);
    bundlesAre(item, 1, total - 10, true);
    // The answer is the loose sticks alone, never the total the counting-on reaches.
    numberIs(item, 0, total - 10);
    hintsAre(item, 'tenAndMissing');
    return;
  }
  check(key === 'howMany', `a known form, not ${key}`, item);
  const scene = item.scene;
  check(scene?.kind === 'g1-things-to-count', 'things to count past ten', item);
  if (scene?.kind !== 'g1-things-to-count') return;
  check(scene.count >= 11 && scene.count <= 20, 'past ten, to twenty', item);
  if (item.steps[0]?.kind === 'number') numberIs(item, 0, scene.count);
  else choiceIs(item, String(scene.count));
  hintsAre(item, 'countThings');
}

function solveTensAndOnes(item: Grade1Item): void {
  const n = param(item, 'n');
  check(item.story.key === 'tensAndOnesOf', 'tens and ones asked', item);
  check(n >= 11 && n <= 99, 'a two-digit number', item);
  check(item.steps[0]?.prompt.key === 'howManyTens', 'tens asked first', item);
  check(item.steps[1]?.prompt.key === 'howManyOnes', 'ones asked after', item);
  numberIs(item, 0, Math.floor(n / 10));
  numberIs(item, 1, n % 10);
  if (item.scene) {
    bundlesAre(item, Math.floor(n / 10), n % 10, true);
    hintsAre(item, 'tensPictured', 0);
    hintsAre(item, 'onesPictured', 1);
  } else {
    check(item.tier > 1, 'the picture stands at the first tier', item);
    hintsAre(item, 'tensAlone', 0);
    hintsAre(item, 'onesAlone', 1);
  }
}

function solveReadWrite(item: Grade1Item): void {
  let n: number;
  if (item.tier === 2) {
    check(item.story.key === 'howReads', 'how the number reads', item);
    const scene = item.scene;
    check(scene?.kind === 'g1-number-card', 'a number card', item);
    if (scene?.kind !== 'g1-number-card') return;
    n = scene.n;
    const step = item.steps[0];
    check(step?.kind === 'choice', 'words to choose from', item);
    if (step?.kind === 'choice')
      for (const option of step.options) {
        const held = numberInWords(renderGrade1Prompt(option.label), item);
        check(option.correct === (held === n), 'the words of the number on the card', item);
        check(Number(option.id) === held, 'the button is the words it shows', item);
      }
  } else {
    n = quotedNumber(item);
    if (item.tier === 1) {
      check(item.story.key === 'whichNumberReads', 'which number reads so', item);
      choiceIs(item, String(n));
    } else {
      check(item.story.key === 'writeNumber', 'write the number', item);
      numberIs(item, 0, n);
    }
  }
  check(n >= 11 && n <= 99, 'a two-digit number to read', item);
  readNumbers++;
  if ([1, 4, 5].includes(n % 10)) trickyEndings++;
  // The swapped-digits slip stands among the buttons wherever it is another number.
  const swapped = (n % 10) * 10 + Math.floor(n / 10);
  const step = item.steps[0];
  if (step?.kind === 'choice' && swapped !== n) {
    check(
      step.options.some((option) => Number(option.id) === swapped),
      'a button with the digits swapped',
      item,
    );
    swappedButtons++;
  }
  hintsAre(item, n >= 11 && n <= 19 ? 'readTeen' : n % 10 === 0 ? 'readRoundTen' : 'readOther');
}

function solveCompareOrder(item: Grade1Item): void {
  const key = item.story.key;
  if (key === 'compareNumbers') {
    const a = param(item, 'a');
    const b = param(item, 'b');
    check(a >= 11 && a <= 99 && b >= 11 && b <= 99, 'two-digit numbers', item);
    choiceIs(item, a > b ? 'more' : a < b ? 'less' : 'same');
    const step = item.steps[0];
    if (step?.kind === 'choice')
      check(
        JSON.stringify(step.options.map((option) => option.id)) ===
          JSON.stringify(['more', 'less', 'same']),
        'the signs stand >, <, =',
        item,
      );
    hintsAre(item, 'compare');
    return;
  }
  if (key === 'whichBiggest' || key === 'whichSmallest') {
    const step = item.steps[0];
    check(step?.kind === 'choice', 'numbers to choose from', item);
    if (step?.kind !== 'choice') return;
    const numbers = step.options.map((option) => Number(option.label.params?.n));
    check(new Set(numbers).size === 3, 'three different numbers', item);
    const tens = numbers.map((n) => Math.floor(n / 10)).sort((x, y) => x - y);
    check(
      tens[1] === (tens[0] ?? 0) + 1 && tens[2] === (tens[0] ?? 0) + 2,
      'the tens decide: three tens in a row',
      item,
    );
    choiceIs(item, String(key === 'whichBiggest' ? Math.max(...numbers) : Math.min(...numbers)));
    hintsAre(item, 'biggestSmallest');
    return;
  }
  check(key === 'orderCards' || key === 'orderCardsBack', `a known form, not ${key}`, item);
  const step = item.steps[0];
  check(step?.kind === 'order', 'cards to order', item);
  if (step?.kind !== 'order') return;
  const tiles = step.tiles.map((tile) => Number(tile.params?.n));
  check(tiles.length === 4 && new Set(tiles).size === 4, 'four different cards', item);
  const down = key === 'orderCardsBack';
  const solved = [...tiles].sort((x, y) => (down ? y - x : x - y));
  check(JSON.stringify(tiles) !== JSON.stringify(solved), 'not dealt in order', item);
  check(
    JSON.stringify(step.answer.map((index) => tiles[index])) === JSON.stringify(solved),
    'the cards in the order asked',
    item,
  );
  hintsAre(item, down ? 'orderDown' : 'orderUp');
}

function solveHundredChart(item: Grade1Item): void {
  check(item.story.key === 'blankCell', 'the empty cell asked', item);
  const scene = item.scene;
  check(scene?.kind === 'g1-hundred-chart', 'a piece of the chart', item);
  if (scene?.kind !== 'g1-hundred-chart') return;
  check(scene.columns === 5, 'five columns, never wider', item);
  check(scene.rows === (item.tier === 1 ? 2 : item.tier === 2 ? 3 : 4), 'rows by tier', item);
  check(scene.start % 10 >= 1 && scene.start % 10 <= 6, 'the piece keeps the columns', item);
  check(scene.blank >= 0 && scene.blank < scene.rows * scene.columns, 'the blank is in it', item);
  // Across is one more, down a row is ten more.
  const solved =
    scene.start + Math.floor(scene.blank / scene.columns) * 10 + (scene.blank % scene.columns);
  check(solved >= 1 && solved <= 100, 'the blank is on the chart', item);
  const last = scene.start + (scene.rows - 1) * 10 + scene.columns - 1;
  check(last <= 100, 'the whole piece is on the chart', item);
  numberIs(item, 0, solved);
  hintsAre(item, 'blankCell');
}

const SOLVERS: Readonly<Record<string, (item: Grade1Item) => void>> = {
  'g1-to-twenty': solveToTwenty,
  'g1-tens-and-ones': solveTensAndOnes,
  'g1-read-write-numbers': solveReadWrite,
  'g1-compare-order-100': solveCompareOrder,
  'g1-hundred-chart': solveHundredChart,
};

describe('block 3 solved from what the child sees', () => {
  it('marks the answer the story, picture and buttons give, 200 seeds by 3 tiers', () => {
    for (const [skillId, generate] of Object.entries(TO_ONE_HUNDRED_GENERATORS))
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 1; seed <= 200; seed++) {
          const item = generate(mulberry32(seed * 7919 + tier), tier);
          check(item.skillId === skillId, 'its own skill', item);
          SOLVERS[skillId]?.(item);
        }
    // The other way round the hint table: every form in it was met.
    expect([...seen].sort()).toEqual(Object.keys(HINTS).sort());
    // The endings 1, 4, 5 after a ten still come often, and the swapped-digits
    // button still stands beside the answer.
    expect(trickyEndings / readNumbers).toBeGreaterThan(0.5);
    expect(swappedButtons).toBeGreaterThan(100);
  });
});
