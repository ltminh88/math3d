// Block 4 solved from what the child sees: the rendered story in Vietnamese
// and in English, and the picture beside it, never the generator's own
// bookkeeping. 300 seeds at each tier for each of stages 18 to 21. The hints
// are checked against a hand-written table of whole sentences, both ways.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import type { Grade1Item } from '../grade1-item';
import { renderGrade1Prompt } from '../grade1-words';
import { ADD_SUBTRACT_100_GENERATORS } from './add-subtract-100-generators';

afterEach(() => setLanguage('vi'));

/** The two hints of each form, whole sentences; {n} stands for a number in the story. */
const HINTS: Readonly<
  Record<string, { vi: readonly [string, string]; en: readonly [string, string] }>
> = {
  roundAdd: {
    vi: ['Mỗi số đều là mấy chục tròn.', 'Cộng hai số chục với nhau.'],
    en: ['Each number is round tens.', 'Add the two tens together.'],
  },
  roundSubtract: {
    vi: ['Mỗi số đều là mấy chục tròn.', 'Lấy số chục đầu trừ số chục sau.'],
    en: ['Each number is round tens.', 'Take the second tens from the first.'],
  },
  roundMissingAdd: {
    vi: ['Một phần còn thiếu nhé.', 'Đếm chục từ {n} tới {n} nhé.'],
    en: ['One part is missing.', 'Count in tens from {n} to {n}.'],
  },
  roundMissingSubtract: {
    vi: ['Một phần còn thiếu nhé.', 'Đếm chục từ {n} tới {n} nhé.'],
    en: ['One part is missing.', 'Count in tens from {n} to {n}.'],
  },
  onesAdd: {
    vi: ['Nhìn cột đơn vị trước nhé.', 'Cộng hai số đơn vị với nhau.'],
    en: ['Look at the ones column first.', 'Add the two ones together.'],
  },
  onesSubtract: {
    vi: ['Nhìn cột đơn vị trước nhé.', 'Lấy đơn vị của số trên trừ đơn vị của số dưới.'],
    en: ['Look at the ones column first.', 'Take the bottom ones from the top ones.'],
  },
  onesMissingAdd: {
    vi: ['Một phần còn thiếu nhé.', 'Đếm từ {n} tới {n} nhé.'],
    en: ['One part is missing.', 'Count on from {n} to {n}.'],
  },
  onesMissingSubtract: {
    vi: ['Một phần còn thiếu nhé.', 'Đếm từ {n} tới {n} nhé.'],
    en: ['One part is missing.', 'Count from {n} up to {n}.'],
  },
  columnOnes: {
    vi: [
      'Hai số viết thẳng cột: chục dưới chục, đơn vị dưới đơn vị.',
      'Tính cột bên phải trước, rồi đến cột bên trái.',
    ],
    en: [
      'The numbers stand in columns: tens under tens, ones under ones.',
      'Work the right column first, then the left.',
    ],
  },
  columnTensAdd: {
    vi: ['Nhìn cột chục nhé.', 'Rồi cộng hai số chục với nhau.'],
    en: ['Look at the tens column.', 'Then add the two tens together.'],
  },
  columnTensSubtract: {
    vi: ['Nhìn cột chục nhé.', 'Rồi lấy chục của số trên trừ chục của số dưới.'],
    en: ['Look at the tens column.', 'Then take the bottom tens from the top tens.'],
  },
  join: {
    vi: ['Nhìn hai đoạn của sơ đồ nhé.', 'Gộp hai phần thì cộng hai số.'],
    en: ['Look at the two parts of the bar.', 'Joining two parts means add the numbers.'],
  },
  take: {
    vi: ['Nhìn cả đoạn dài của sơ đồ nhé.', 'Bớt đi một phần thì lấy cả trừ phần bớt.'],
    en: ['Look at the whole long bar.', 'Taking a part away means subtract it from the whole.'],
  },
  younger: {
    vi: ['Nhìn hai thanh thẳng mép trái nhé.', 'Em kém chị mấy tuổi thì lấy tuổi chị trừ đi.'],
    en: [
      'Look at the two bars, left edges together.',
      'Younger by some years means take them from her age.',
    ],
  },
  older: {
    vi: ['Nhìn hai thanh thẳng mép trái nhé.', 'Bố hơn mẹ mấy tuổi thì cộng thêm vào tuổi mẹ.'],
    en: [
      'Look at the two bars, left edges together.',
      'Older by some years means add them to her age.',
    ],
  },
  howMuchOlder: {
    vi: ['Nhìn hai thanh thẳng mép trái nhé.', 'Hơn bao nhiêu là phần thanh dài hơn ra.'],
    en: [
      'Look at the two bars, left edges together.',
      'How much older is the part the long bar sticks out.',
    ],
  },
};

const seen = new Set<string>();

function check(condition: boolean, what: string, item: Grade1Item): void {
  if (!condition) throw new Error(`${what}: ${JSON.stringify(item)}`);
}

function hintsAre(item: Grade1Item, form: string, step = 0): void {
  seen.add(form);
  for (const language of ['vi', 'en'] as const) {
    setLanguage(language);
    const got = item.hints[step]?.map((hint) => renderGrade1Prompt(hint).replace(/\d+/g, '{n}'));
    check(
      JSON.stringify(got) === JSON.stringify(HINTS[form]?.[language]),
      `hints of ${form} in ${language}: ${JSON.stringify(got)}`,
      item,
    );
  }
  setLanguage('vi');
}

function answerIs(item: Grade1Item, solved: number, step = 0): void {
  const one = item.steps[step];
  check(one?.kind === 'number', 'a number step', item);
  if (one?.kind === 'number') check(one.answer === solved, `answer is ${solved}`, item);
}

const noCarry = (a: number, b: number): boolean =>
  Math.floor(a / 10) + Math.floor(b / 10) <= 9 && (a % 10) + (b % 10) <= 9;
const noBorrow = (a: number, b: number): boolean =>
  Math.floor(a / 10) >= Math.floor(b / 10) && a % 10 >= b % 10;

interface Sum {
  readonly left: number | null;
  readonly op: '+' | '−';
  readonly right: number | null;
  readonly result: number | null;
}

function readSum(item: Grade1Item): Sum {
  const read = (text: string): Sum => {
    const match = /^(\d+|\?) ([+−]) (\d+|\?) = (\d+|\?)$/.exec(text);
    check(match !== null, `a sum the child can read: ${text}`, item);
    const value = (part: string | undefined): number | null =>
      part === '?' || part === undefined ? null : Number(part);
    return {
      left: value(match?.[1]),
      op: match?.[2] as '+' | '−',
      right: value(match?.[3]),
      result: value(match?.[4]),
    };
  };
  setLanguage('vi');
  const vi = read(renderGrade1Prompt(item.story));
  setLanguage('en');
  const en = read(renderGrade1Prompt(item.story));
  setLanguage('vi');
  check(JSON.stringify(vi) === JSON.stringify(en), 'the sum reads the same in English', item);
  return vi;
}

function solveSum(sum: Sum, item: Grade1Item): { a: number; b: number; c: number } {
  const { left, op, right, result } = sum;
  if (left !== null && right !== null && result === null)
    return { a: left, b: right, c: op === '+' ? left + right : left - right };
  if (left !== null && right === null && result !== null)
    return { a: left, b: op === '+' ? result - left : left - result, c: result };
  if (left === null && right !== null && result !== null && op === '+')
    return { a: result - right, b: right, c: result };
  throw new Error(`a form of sum stage 18-20 never asks: ${JSON.stringify(item)}`);
}

/** The bundles picture shows exactly these numbers, joining or gone. */
function bundlesShow(
  item: Grade1Item,
  first: number,
  second: number | null,
  way: 'join' | 'gone',
): void {
  const picture = item.scene ?? item.hintScene;
  check(picture?.kind === 'g1-bundles', 'a bundles picture', item);
  if (picture?.kind !== 'g1-bundles') return;
  check(picture.tens * 10 + picture.ones === first, `first group is ${first}`, item);
  if (second === null) {
    check(picture.second === undefined, 'only the known part is drawn', item);
  } else {
    check(
      picture.second !== undefined &&
        picture.second.tens * 10 + picture.second.ones === second &&
        picture.second.way === way,
      `second group is ${second} ${way}`,
      item,
    );
  }
  const drawnBundles =
    picture.second?.way === 'gone' ? picture.tens : picture.tens + (picture.second?.tens ?? 0);
  const drawnLoose =
    picture.second?.way === 'gone' ? picture.ones : picture.ones + (picture.second?.ones ?? 0);
  check(drawnBundles <= 9, 'at most nine bundles drawn', item);
  check(drawnLoose <= 9, 'at most nine loose sticks drawn', item);
}

function solveRoundTens(item: Grade1Item, tier: SkillTier): void {
  const sum = readSum(item);
  const { a, b, c } = solveSum(sum, item);
  check(a % 10 === 0 && b % 10 === 0 && a >= 10 && b >= 10, 'both numbers round tens', item);
  check(c >= 10 && c <= 90, 'the result stands from 10 to 90', item);
  if (tier === 1) {
    check(sum.result === null, 'tier 1 asks the result', item);
    bundlesShow(item, a, b, sum.op === '+' ? 'join' : 'gone');
    check(item.scene !== undefined && item.hintScene === undefined, 'picture from the start', item);
    hintsAre(item, sum.op === '+' ? 'roundAdd' : 'roundSubtract');
    answerIs(item, c);
  } else {
    check(sum.result !== null, 'higher tiers hide one number', item);
    const known = sum.left ?? sum.right;
    check(known !== null, 'one number is known', item);
    bundlesShow(item, known as number, null, 'join');
    check(item.hintScene !== undefined && item.scene === undefined, 'picture at the hint', item);
    hintsAre(item, sum.op === '+' ? 'roundMissingAdd' : 'roundMissingSubtract');
    answerIs(item, sum.left === null ? a : b);
  }
}

function solveTwoDigitOneDigit(item: Grade1Item, tier: SkillTier): void {
  const sum = readSum(item);
  const { a, b, c } = solveSum(sum, item);
  const twoDigit = Math.max(a, b);
  const oneDigit = Math.min(a, b);
  check(twoDigit >= 10 && twoDigit <= 99, 'one number has two digits', item);
  check(oneDigit >= 1 && oneDigit <= 9, 'the other has one digit', item);
  check(sum.op === '+' ? noCarry(a, b) : noBorrow(a, b), 'the ones column is quiet', item);
  if (sum.result === null) {
    check(tier === 1 ? a === twoDigit : true, 'tier 1 stands the two-digit number first', item);
    bundlesShow(item, a, b, sum.op === '+' ? 'join' : 'gone');
    hintsAre(item, sum.op === '+' ? 'onesAdd' : 'onesSubtract');
    answerIs(item, c);
  } else {
    check(
      tier > 1 && sum.left === a && sum.right === null,
      'the hidden number is the small one',
      item,
    );
    bundlesShow(item, a, null, 'join');
    hintsAre(item, sum.op === '+' ? 'onesMissingAdd' : 'onesMissingSubtract');
    answerIs(item, b);
  }
  if (tier === 1) check(item.scene !== undefined, 'picture from the start', item);
  else check(item.hintScene !== undefined && item.scene === undefined, 'picture at the hint', item);
}

function solveColumnSums(item: Grade1Item, tier: SkillTier): void {
  const sum = readSum(item);
  check(sum.left !== null && sum.right !== null && sum.result === null, 'both numbers shown', item);
  const a = sum.left as number;
  const b = sum.right as number;
  check(a >= 10 && a <= 99 && b >= 10 && b <= 99, 'both numbers have two digits', item);
  check(sum.op === '+' ? noCarry(a, b) : noBorrow(a, b), 'no column carries or borrows', item);
  const result = sum.op === '+' ? a + b : a - b;
  check(result >= 10, 'the result is at least ten', item);
  check(item.steps.length === 2, 'two steps, ones then tens', item);
  answerIs(item, result % 10, 0);
  answerIs(item, Math.floor(result / 10), 1);
  const scene = item.scene;
  check(scene?.kind === 'g1-column-sum', 'a column picture', item);
  if (scene?.kind === 'g1-column-sum') {
    check(
      scene.top === a && scene.bottom === b && scene.op === sum.op,
      'the column is the sum',
      item,
    );
    check(scene.bundles === (tier === 1), 'bundles beside it at tier 1 only', item);
  }
  hintsAre(item, 'columnOnes', 0);
  hintsAre(item, sum.op === '+' ? 'columnTensAdd' : 'columnTensSubtract', 1);
}

interface WordStory {
  readonly form: string;
  readonly vi: RegExp;
  readonly en: RegExp;
  readonly ranges: (a: number, b: number, answer: number) => boolean;
  readonly answer: (a: number, b: number) => number;
  readonly bar: (a: number, b: number) => Record<string, unknown>;
}

const barOf = (
  mode: string,
  first: number,
  second: number,
  unknown: string,
): Record<string, unknown> => ({ kind: 'g1-two-part-bar', mode, first, second, unknown });

const WORD_STORIES: readonly WordStory[] = [
  {
    form: 'join',
    vi: /^Lớp em có (\d+) bạn nữ và (\d+) bạn nam\. Có tất cả bao nhiêu bạn\?$/,
    en: /^Our class has (\d+) girls and (\d+) boys\. How many children is that\?$/,
    ranges: (a, b, answer) => a >= 10 && b >= 10 && answer >= 24 && answer <= 39,
    answer: (a, b) => a + b,
    bar: (a, b) => barOf('join', a, b, 'total'),
  },
  {
    form: 'take',
    vi: /^Lớp em có (\d+) bạn, trong đó có (\d+) bạn nam\. Có bao nhiêu bạn nữ\?$/,
    en: /^Our class has (\d+) children\. (\d+) are boys\. How many are girls\?$/,
    ranges: (a, b, answer) => a >= 24 && a <= 39 && b >= 10 && answer >= 10,
    answer: (a, b) => a - b,
    bar: (a, b) => barOf('join', a - b, b, 'first'),
  },
  {
    form: 'join',
    vi: /^Vườn có (\d+) cây cam và (\d+) cây bưởi\. Có tất cả bao nhiêu cây\?$/,
    en: /^A garden has (\d+) orange trees and (\d+) lemon trees\. How many trees\?$/,
    ranges: (a, b) => a >= 10 && a <= 60 && b >= 10 && b <= 60,
    answer: (a, b) => a + b,
    bar: (a, b) => barOf('join', a, b, 'total'),
  },
  {
    form: 'take',
    vi: /^Cây cam có (\d+) quả, mẹ hái (\d+) quả\. Trên cây còn bao nhiêu quả\?$/,
    en: /^An orange tree has (\d+) oranges\. Mum picks (\d+)\. How many are left\?$/,
    ranges: (a, b, answer) => a >= 25 && a <= 98 && b >= 10 && b <= 40 && answer >= 10,
    answer: (a, b) => a - b,
    bar: (a, b) => barOf('take', a - b, b, 'first'),
  },
  {
    form: 'take',
    vi: /^Truyện có (\d+) trang, em đã đọc (\d+) trang\. Còn bao nhiêu trang\?$/,
    en: /^My book has (\d+) pages\. I have read (\d+)\. How many pages are left\?$/,
    ranges: (a, b, answer) => a >= 24 && a <= 96 && b >= 10 && answer >= 10,
    answer: (a, b) => a - b,
    bar: (a, b) => barOf('take', a - b, b, 'first'),
  },
  {
    form: 'join',
    vi: /^Hôm qua em đọc (\d+) trang, hôm nay (\d+) trang\. Tất cả bao nhiêu trang\?$/,
    en: /^I read (\d+) pages yesterday and (\d+) today\. How many in all\?$/,
    ranges: (a, b) => a >= 10 && a <= 30 && b >= 10 && b <= 30,
    answer: (a, b) => a + b,
    bar: (a, b) => barOf('join', a, b, 'total'),
  },
  {
    form: 'younger',
    vi: /^Chị (\d+) tuổi, em kém chị (\d+) tuổi\. Em bao nhiêu tuổi\?$/,
    en: /^My sister is (\d+)\. I am (\d+) years younger\. How old am I\?$/,
    ranges: (a, b) => a >= 12 && a <= 19 && b >= 2 && b <= 9,
    answer: (a, b) => a - b,
    bar: (a, b) => barOf('compare', a, a - b, 'second'),
  },
  {
    form: 'older',
    vi: /^Mẹ (\d+) tuổi, bố hơn mẹ (\d+) tuổi\. Bố bao nhiêu tuổi\?$/,
    en: /^Mum is (\d+)\. Dad is (\d+) years? older\. How old is Dad\?$/,
    ranges: (a, b) => a >= 28 && a <= 45 && b >= 1 && b <= 6,
    answer: (a, b) => a + b,
    bar: (a, b) => barOf('compare', a + b, a, 'second'),
  },
  {
    form: 'howMuchOlder',
    vi: /^Mẹ (\d+) tuổi, con (\d+) tuổi\. Mẹ hơn con bao nhiêu tuổi\?$/,
    en: /^Mum is (\d+) and I am (\d+)\. How many years older is Mum\?$/,
    ranges: (a, b, answer) => b >= 6 && b <= 9 && answer >= 22 && answer <= 36 && a === b + answer,
    answer: (a, b) => a - b,
    bar: (a, b) => barOf('compare', a, b, 'difference'),
  },
];

function solveWordProblem(item: Grade1Item, tier: SkillTier): void {
  setLanguage('vi');
  const viText = renderGrade1Prompt(item.story);
  setLanguage('en');
  const enText = renderGrade1Prompt(item.story);
  setLanguage('vi');
  check(viText.length <= 70, 'the story fits in seventy characters', item);
  const story = WORD_STORIES.find((one) => one.vi.test(viText));
  check(story !== undefined, `a story of the table: ${viText}`, item);
  if (!story) return;
  const viMatch = story.vi.exec(viText);
  const enMatch = story.en.exec(enText);
  check(enMatch !== null, `the same story in English: ${enText}`, item);
  const a = Number(viMatch?.[1]);
  const b = Number(viMatch?.[2]);
  check(Number(enMatch?.[1]) === a && Number(enMatch?.[2]) === b, 'same numbers in English', item);
  if (tier === 1)
    check(
      !['younger', 'older', 'howMuchOlder'].includes(story.form),
      'age stories wait for higher tiers',
      item,
    );
  const answer = story.answer(a, b);
  check(story.ranges(a, b, answer), 'the numbers stay true to life', item);
  const adding = story.form === 'join' || story.form === 'older';
  check(adding ? noCarry(a, b) : noBorrow(a, b), 'no column carries or borrows', item);
  answerIs(item, answer);
  const picture = tier === 1 ? item.scene : item.hintScene;
  check(
    JSON.stringify(picture) === JSON.stringify(story.bar(a, b)),
    'the bar labels the story, ? on the part to find',
    item,
  );
  if (tier === 1) check(item.hintScene === undefined, 'bar from the start', item);
  else check(item.scene === undefined, 'bar at the second hint', item);
  hintsAre(item, story.form);
}

const STAGES: Readonly<Record<string, (item: Grade1Item, tier: SkillTier) => void>> = {
  'g1-round-tens': solveRoundTens,
  'g1-two-digit-one-digit': solveTwoDigitOneDigit,
  'g1-column-sums': solveColumnSums,
  'g1-word-problems-100': solveWordProblem,
};

describe('block 4 solved from the story and the picture', () => {
  it('answers 300 seeds at every tier of stages 18 to 21, in both languages', () => {
    for (const [skillId, solve] of Object.entries(STAGES)) {
      const distinctTier1 = new Set<string>();
      const distinctHigher = new Set<string>();
      for (const tier of [1, 2, 3] as const)
        for (let seed = 1; seed <= 300; seed++) {
          const generator = ADD_SUBTRACT_100_GENERATORS[skillId];
          if (!generator) throw new Error(`no generator for ${skillId}`);
          const item = generator(mulberry32(seed * 31 + tier), tier);
          solve(item, tier);
          setLanguage('vi');
          (tier === 1 ? distinctTier1 : distinctHigher).add(renderGrade1Prompt(item.story));
        }
      expect(distinctTier1.size, `${skillId} tier 1 distinct questions`).toBeGreaterThanOrEqual(48);
      expect(distinctHigher.size, `${skillId} tiers 2+3 distinct questions`).toBeGreaterThanOrEqual(
        48,
      );
    }
    expect([...seen].sort()).toEqual(Object.keys(HINTS).sort());
  });
});
