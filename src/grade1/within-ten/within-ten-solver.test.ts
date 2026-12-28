// Block 2 solved from what the child sees: the rendered story in Vietnamese
// and in English, the picture, and the buttons — never the generator's own
// bookkeeping. 300 seeds at each tier for each of the seven skills of stages
// 7 to 12. A story's direction is read from its words ("bay tới" against
// "bay đi", "flew in" against "swam away") and must agree with the picture,
// the final question and the answer. The hints are checked against a
// hand-written table of whole sentences, both ways, and the ten-frame of the
// second hint holds only a number given in the question.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import type { Grade1Item } from '../grade1-item';
import { renderGrade1Prompt } from '../grade1-words';
import { WITHIN_TEN_GENERATORS } from './within-ten-generators';

afterEach(() => setLanguage('vi'));

/** The two hints of each form, whole sentences; {a}, {b}, {c} the numbers of the sum as
 * written ({big} and {small} the larger and smaller of the two), {thing} the thing named. */
const HINTS: Readonly<
  Record<string, { vi: readonly [string, string]; en: readonly [string, string] }>
> = {
  joinNumber: {
    vi: [
      'Chạm từng {thing} ở cả hai nhóm để đếm.',
      'Đếm hết nhóm này rồi đếm tiếp sang nhóm kia, đừng đếm lại từ đầu.',
    ],
    en: [
      'Touch each one in both groups to count them.',
      'Count one group, then go on counting in the other one.',
    ],
  },
  joinSum: {
    vi: [
      'Đếm riêng từng nhóm xem mỗi nhóm có mấy {thing}.',
      'Gộp lại là phép cộng: số của nhóm này cộng số của nhóm kia.',
    ],
    en: [
      'Count each group by itself.',
      'Putting together is plus: one group plus the other group.',
    ],
  },
  takeNumber: {
    vi: ['Nhìn xem bớt đi những {thing} nào.', 'Chỉ đếm những {thing} còn lại thôi nhé.'],
    en: ['See which ones go away.', 'Count only the ones that are left.'],
  },
  takeNoneLeft: {
    vi: ['Nhìn xem bớt đi những {thing} nào.', 'Nhìn xem còn {thing} nào ở lại không nhé.'],
    en: ['See which ones go away.', 'See whether any are left at all.'],
  },
  takeSum: {
    vi: [
      'Lúc đầu có mấy {thing}? Rồi bớt đi mấy {thing}?',
      'Bớt đi là phép trừ: số lúc đầu đứng trước, số bớt đi đứng sau.',
    ],
    en: [
      'How many were there at the start? How many went away?',
      'Taking away is minus: the number at the start comes first.',
    ],
  },
  addResult: {
    vi: [
      'Giơ {a} ngón tay, rồi giơ thêm {b} ngón nữa.',
      'Nhớ số {big} trong đầu, rồi đếm thêm {small} số nữa.',
    ],
    en: [
      'Hold up {a} finger, then {b} more.',
      'Keep {big} in your head, then count on {small} more.',
    ],
  },
  addMissingSecond: {
    vi: [
      'Giơ {a} ngón tay. Phải giơ thêm mấy ngón nữa để được {c}?',
      'Đếm tiếp sau {a} đến {c}, mỗi số giơ một ngón. Giơ mấy ngón thì bấm số đó.',
    ],
    en: [
      'Hold up {a} finger. How many more make {c}?',
      'Count on after {a}, up to {c}: one finger for each number. How many?',
    ],
  },
  addMissingFirst: {
    vi: ['Giơ {c} ngón tay, rồi gập {b} ngón lại.', '{b} thêm mấy thì được {c}?'],
    en: ['Hold up {c} finger, then fold {b} down.', '{b} and how many more make {c}?'],
  },
  addAlreadyThere: {
    vi: [
      'Giơ {a} ngón tay. Phải giơ thêm mấy ngón nữa để được {c}?',
      'Có sẵn {a} rồi. Muốn được {c} thì có cần thêm nữa không?',
    ],
    en: [
      'Hold up {a} finger. How many more make {c}?',
      'There is {a} already. Do you need any more to make {c}?',
    ],
  },
  takeResult: {
    vi: [
      'Giơ {a} ngón tay, rồi gập {b} ngón lại.',
      'Đứng ở số {a}, lùi lại {b} bước. Dừng ở số nào thì bấm số đó.',
    ],
    en: [
      'Hold up {a} finger, then fold {b} down.',
      'Stand on {a} and take {b} step back. Where do you stop?',
    ],
  },
  takeMissing: {
    vi: [
      'Giơ {a} ngón tay. Phải gập mấy ngón để còn {c} ngón?',
      'Đứng ở số {a}, lùi từng bước tới số {c}. Lùi mấy bước thì bấm số đó.',
    ],
    en: [
      'Hold up {a} finger. How many must you fold to leave {c}?',
      'Stand on {a} and step back to {c}. How many step is that?',
    ],
  },
  takeMissingNone: {
    vi: [
      'Giơ {a} ngón tay. Phải gập mấy ngón thì hết?',
      'Đứng ở số {a}, lùi từng bước tới số {c}. Lùi mấy bước thì bấm số đó.',
    ],
    en: [
      'Hold up {a} finger. How many must you fold to leave none?',
      'Stand on {a} and step back to {c}. How many step is that?',
    ],
  },
  takeStillThere: {
    vi: [
      'Giơ {a} ngón tay. Phải gập mấy ngón để còn {c} ngón?',
      'Có {a}, bớt rồi vẫn còn {c}. Vậy có bớt đi cái nào không?',
    ],
    en: [
      'Hold up {a} finger. How many must you fold to leave {c}?',
      'There were {a} and there are still {c}. Did any go away?',
    ],
  },
  withZeroAdd: {
    vi: ['Số 0 nghĩa là không có gì cả.', 'Cộng với 0 thì số kia vẫn giữ nguyên.'],
    en: ['0 means nothing at all.', 'Add 0, and the other number stays as it is.'],
  },
  withZeroTake: {
    vi: ['Số 0 nghĩa là không có gì cả.', 'Trừ đi 0 là không bớt gì: số kia vẫn giữ nguyên.'],
    en: ['0 means nothing at all.', 'Take away 0, and the number stays as it is.'],
  },
  takeAll: {
    vi: ['Giơ {a} ngón tay, rồi gập hết lại.', 'Bớt đi hết thì có còn lại cái nào không?'],
    en: ['Hold up {a} finger, then fold every one down.', 'Take them all away. Is anything left?'],
  },
  compare: {
    vi: [
      'Tính từng bên xem được mấy, rồi mới so sánh.',
      'Đầu nhọn của dấu chỉ vào số bé. Hai bên như nhau thì chọn dấu =.',
    ],
    en: [
      'Work out what each side makes, then compare.',
      'The sign points at the smaller number. If both are the same, pick =.',
    ],
  },
  matchResult: {
    vi: [
      'Làm phép tính đầu tiên trước nhé.',
      'Làm xong phép nào thì nối phép đó, rồi mới sang phép sau.',
    ],
    en: ['Work out the first one.', 'Join each one as soon as you have worked it out.'],
  },
  matchEqual: {
    vi: [
      'Làm phép tính đầu tiên trước nhé.',
      'Tính cả hai bên. Hai phép cùng kết quả thì nối với nhau.',
    ],
    en: ['Work out the first one.', 'Work out both sides. Join two that make the same number.'],
  },
  storyAdd: {
    vi: [
      'Nhìn hình xem: thêm vào hay bớt đi?',
      'Thêm vào thì làm phép cộng. Chạm vào hình để đếm cũng được.',
    ],
    en: [
      'Look at the picture: are more coming, or are some leaving?',
      'More come, so it is plus. You can count on the picture too.',
    ],
  },
  storyTakeNone: {
    vi: ['Nhìn hình xem: thêm vào hay bớt đi?', 'Nhìn xem còn {thing} nào ở lại không nhé.'],
    en: [
      'Look at the picture: are more coming, or are some leaving?',
      'See whether any are left at all.',
    ],
  },
  storyTake: {
    vi: [
      'Nhìn hình xem: thêm vào hay bớt đi?',
      'Bớt đi thì làm phép trừ. Chạm vào hình để đếm cũng được.',
    ],
    en: [
      'Look at the picture: are more coming, or are some leaving?',
      'Some go, so it is minus. You can count on the picture too.',
    ],
  },
};

const seen = new Set<string>();

function check(condition: boolean, what: string, item: Grade1Item): void {
  if (!condition) throw new Error(`${what}: ${JSON.stringify(item)}`);
}

const THING_WORDS =
  /(?<![\p{L}])(?:con cá|con chim|con bướm|con ong|con thỏ|con mèo|con chó|quả bóng bay|quả bóng|quả táo|quả cam|quả chuối|quả dâu|củ cà rốt|bông hoa|chiếc xe|con|quả|bông|chiếc|củ)(?![\p{L}])/gu;

function hintsAre(
  item: Grade1Item,
  form: string,
  numbers: Readonly<Record<string, number>> = {},
): void {
  seen.add(form);
  for (const language of ['vi', 'en'] as const) {
    setLanguage(language);
    const got = item.hints[0]?.map((hint) =>
      renderGrade1Prompt(hint)
        .replace(/\bfingers\b/g, 'finger')
        .replace(/\bsteps\b/g, 'step')
        .replace(/\bThere are\b/g, 'There is')
        .replace(/kết quả/g, 'kết-qua')
        .replace(THING_WORDS, ' {thing}')
        .replace(/kết-qua/g, 'kết quả')
        .replace(/ ?\{thing\}( \{thing\})+/g, ' {thing}')
        .replace(/^(\{thing\})/, ' {thing}')
        .replace(/ {2,}/g, ' ')
        .trim(),
    );
    const want = HINTS[form]?.[language].map((sentence) =>
      sentence.replace(/\{(\w+)\}/g, (whole, name: string) =>
        name === 'thing' ? whole : String(numbers[name] ?? whole),
      ),
    );
    check(
      JSON.stringify(got) === JSON.stringify(want),
      `hints of ${form} in ${language}: ${JSON.stringify(got)}`,
      item,
    );
  }
  setLanguage('vi');
}

function storyIn(item: Grade1Item, language: 'vi' | 'en'): string {
  setLanguage(language);
  const text = renderGrade1Prompt(item.story);
  setLanguage('vi');
  return text;
}

const numbersIn = (text: string): number[] => (text.match(/\d+/g) ?? []).map(Number);

/** The value of a written side or button: "4 + 3", "8 − 3" or a plain number. */
function worthOf(text: string, item: Grade1Item): number {
  const sum = /^(\d+) ([+−]) (\d+)$/.exec(text.trim());
  if (sum)
    return sum[2] === '+' ? Number(sum[1]) + Number(sum[3]) : Number(sum[1]) - Number(sum[3]);
  check(/^\d+$/.test(text.trim()), `a number or a sum: ${text}`, item);
  return Number(text);
}

/** The one right button says this, and no button stands twice. */
function choiceIs(item: Grade1Item, solved: string): void {
  const step = item.steps[0];
  check(step?.kind === 'choice', 'a choice step', item);
  if (step?.kind !== 'choice') return;
  setLanguage('vi');
  const labels = step.options.map((option) => renderGrade1Prompt(option.label));
  const right = step.options.filter((option) => option.correct);
  check(right.length === 1, 'exactly one right button', item);
  check(
    right[0] !== undefined && renderGrade1Prompt(right[0].label) === solved,
    `right button is ${solved}, buttons are ${labels.join(' / ')}`,
    item,
  );
  check(new Set(labels).size === labels.length, 'no button twice', item);
}

function typedIs(item: Grade1Item, solved: number): void {
  const step = item.steps[0];
  check(step?.kind === 'number', 'a typed step', item);
  if (step?.kind === 'number') check(step.answer === solved, `answer is ${solved}`, item);
}

/** The ten-frame of the second hint holds exactly the given number, nothing worked out. */
function frameHolds(item: Grade1Item, given: number): void {
  const scene = item.hintScene;
  check(scene?.kind === 'g1-ten-frame', 'a ten-frame at the second hint', item);
  if (scene?.kind === 'g1-ten-frame')
    check(scene.count === given, `the frame holds the given ${given}, not a result`, item);
}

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
  const vi = read(storyIn(item, 'vi'));
  const en = read(storyIn(item, 'en'));
  check(JSON.stringify(vi) === JSON.stringify(en), 'the sum reads the same in English', item);
  return vi;
}

function solveAddWithinTen(item: Grade1Item): void {
  const sum = readSum(item);
  check(sum.op === '+', 'an adding sum', item);
  if (sum.left !== null && sum.right !== null && sum.result === null) {
    const [a, b] = [sum.left, sum.right];
    check(a + b <= 10, 'within ten', item);
    typedIs(item, a + b);
    frameHolds(item, Math.max(a, b));
    hintsAre(item, a === 0 || b === 0 ? 'withZeroAdd' : 'addResult', {
      a,
      b,
      big: Math.max(a, b),
      small: Math.min(a, b),
    });
  } else if (sum.left !== null && sum.right === null && sum.result !== null) {
    const [a, c] = [sum.left, sum.result];
    check(c <= 10 && a <= c, 'within ten', item);
    typedIs(item, c - a);
    frameHolds(item, a);
    hintsAre(item, c === a ? 'addAlreadyThere' : 'addMissingSecond', { a, c });
  } else if (sum.left === null && sum.right !== null && sum.result !== null) {
    const [b, c] = [sum.right, sum.result];
    check(c <= 10 && b <= c, 'within ten', item);
    typedIs(item, c - b);
    frameHolds(item, b);
    hintsAre(item, 'addMissingFirst', { b, c });
  } else check(false, 'a form stage 8 asks', item);
}

function solveTakeWithinTen(item: Grade1Item): void {
  const sum = readSum(item);
  check(sum.op === '−', 'a taking-away sum', item);
  if (sum.left !== null && sum.right !== null && sum.result === null) {
    const [a, b] = [sum.left, sum.right];
    check(a <= 10 && b <= a, 'within ten', item);
    typedIs(item, a - b);
    frameHolds(item, a);
    hintsAre(item, b === 0 ? 'withZeroTake' : a === b && a > 0 ? 'takeAll' : 'takeResult', {
      a,
      b,
    });
  } else if (sum.left !== null && sum.right === null && sum.result !== null) {
    const [a, c] = [sum.left, sum.result];
    check(a <= 10 && c <= a, 'within ten', item);
    typedIs(item, a - c);
    frameHolds(item, a);
    hintsAre(item, c === 0 ? 'takeMissingNone' : c === a ? 'takeStillThere' : 'takeMissing', {
      a,
      c,
    });
  } else check(false, 'a form stage 10 asks', item);
}

/** The picture of joining or taking away, read for its two numbers. */
function picturePair(item: Grade1Item): { sign: '+' | '−'; a: number; b: number } {
  const scene = item.scene;
  if (scene?.kind === 'g1-two-groups') {
    check(scene.mode === 'join', 'the groups join', item);
    return { sign: '+', a: scene.first, b: scene.second };
  }
  check(scene?.kind === 'g1-take-away', 'a take-away picture', item);
  if (scene?.kind === 'g1-take-away') return { sign: '−', a: scene.count, b: scene.taken };
  throw new Error(`no picture: ${JSON.stringify(item)}`);
}

const answerOf = (sign: '+' | '−', a: number, b: number): number => (sign === '+' ? a + b : a - b);

/** A choice of numbers or of sums, solved from the picture. */
function pictureChoice(item: Grade1Item, sign: '+' | '−', a: number, b: number): 'number' | 'sum' {
  const step = item.steps[0];
  if (step?.kind === 'number') {
    typedIs(item, answerOf(sign, a, b));
    return 'number';
  }
  check(step?.kind === 'choice', 'a choice step', item);
  if (step?.kind !== 'choice') return 'number';
  setLanguage('vi');
  const right = step.options.find((option) => option.correct);
  const label = right ? renderGrade1Prompt(right.label) : '';
  if (/^\d+$/.test(label)) {
    choiceIs(item, String(answerOf(sign, a, b)));
    return 'number';
  }
  check(worthOf(label, item) === answerOf(sign, a, b), 'the right sum makes the answer', item);
  check(
    label === `${a} ${sign} ${b}` || (sign === '+' && label === `${b} ${sign} ${a}`),
    `the right sum is the picture's own: ${label}`,
    item,
  );
  for (const option of step.options)
    if (!option.correct)
      check(
        worthOf(renderGrade1Prompt(option.label), item) !== answerOf(sign, a, b) ||
          renderGrade1Prompt(option.label).includes(sign === '+' ? '−' : '+'),
        'no wrong button also says it',
        item,
      );
  return 'sum';
}

function solveJoinGroups(item: Grade1Item): void {
  const { sign, a, b } = picturePair(item);
  check(sign === '+', 'two groups join', item);
  const vi = storyIn(item, 'vi');
  const en = storyIn(item, 'en');
  if (vi === 'Phép tính nào đúng với hình?') {
    check(en === 'Which sum goes with the picture?', 'the same question in English', item);
  } else {
    check(numbersIn(vi).join() === [a, b].join(), 'the story names the groups', item);
    check(numbersIn(en).join() === [a, b].join(), 'the same numbers in English', item);
    check(vi.includes('Gộp') && en.includes('together'), 'the story joins', item);
  }
  const form = pictureChoice(item, sign, a, b);
  hintsAre(item, form === 'sum' ? 'joinSum' : 'joinNumber');
}

const GONE_VI = ['bay đi', 'bay mất', 'bơi đi', 'chạy đi', 'chạy ra', 'lấy đi'];
const GONE_EN = ['flew away', 'swam away', 'ran away', 'drove away', 'took'];

function solveTakeSomeAway(item: Grade1Item): void {
  const { sign, a, b } = picturePair(item);
  check(sign === '−', 'things go away', item);
  const vi = storyIn(item, 'vi');
  const en = storyIn(item, 'en');
  check(numbersIn(vi).join() === [a, b].join(), 'the story names start and gone', item);
  check(numbersIn(en).join() === [a, b].join(), 'the same numbers in English', item);
  check(
    GONE_VI.some((words) => vi.includes(words)),
    `the story takes away: ${vi}`,
    item,
  );
  check(
    GONE_EN.some((words) => en.includes(words)),
    `the story takes away: ${en}`,
    item,
  );
  const form = pictureChoice(item, sign, a, b);
  if (form === 'sum') {
    check(vi.includes('Phép tính nào đúng?'), 'asked for the sum', item);
    hintsAre(item, 'takeSum');
  } else {
    check(vi.includes('Còn mấy'), 'asked what is left', item);
    check(en.includes('How many are left?'), 'asked what is left in English', item);
    hintsAre(item, a === b ? 'takeNoneLeft' : 'takeNumber');
  }
}

function solveCompareSums(item: Grade1Item): void {
  const vi = storyIn(item, 'vi');
  check(storyIn(item, 'en') === vi, 'the sides read the same in English', item);
  const sides = vi.split(' … ');
  check(sides.length === 2, 'two sides to compare', item);
  const [leftText, rightText] = sides as [string, string];
  const left = worthOf(leftText, item);
  const right = worthOf(rightText, item);
  check(left >= 1 && left <= 10 && right >= 1 && right <= 10, 'both sides within ten', item);
  check(Math.abs(left - right) <= 2, 'the sides stand close', item);
  choiceIs(item, left < right ? '<' : left > right ? '>' : '=');
  // The frame holds the first number written on the left, never what a side makes.
  frameHolds(item, numbersIn(leftText)[0] as number);
  hintsAre(item, 'compare');
}

function solveMatchSums(item: Grade1Item): void {
  const vi = storyIn(item, 'vi');
  const en = storyIn(item, 'en');
  const equal = vi === 'Nối hai phép tính có kết quả bằng nhau.';
  check(
    equal
      ? en === 'Join the sums that make the same number.'
      : vi === 'Nối phép tính với kết quả đúng.' && en === 'Join each sum to its answer.',
    'the same task in English',
    item,
  );
  const step = item.steps[0];
  check(step?.kind === 'match', 'a matching step', item);
  if (step?.kind !== 'match') return;
  setLanguage('vi');
  const left = step.left.map((label) => renderGrade1Prompt(label));
  const right = step.right.map((one) => renderGrade1Prompt(one.label));
  check(left.length === 3 && right.length === 3, 'three pairs', item);
  const leftWorths = left.map((text) => worthOf(text, item));
  check(new Set(leftWorths).size === 3, 'three different answers', item);
  for (const [from, to] of step.pairs.entries()) {
    const partner = right[to] as string;
    check(worthOf(partner, item) === leftWorths[from], `${left[from]} joins ${partner}`, item);
    if (equal) check(/[+−]/.test(partner), 'the partner is a sum too', item);
    else check(/^\d+$/.test(partner), 'the partner is the result', item);
  }
  check(
    step.pairs.some((to, from) => to !== from),
    'not every pair already stands side by side',
    item,
  );
  hintsAre(item, equal ? 'matchEqual' : 'matchResult');
}

const MORE_VI = ['bay tới', 'bơi tới', 'chạy tới', 'chạy vào', 'bỏ thêm', 'mua thêm', 'cắm thêm'];
const MORE_EN = ['flew in', 'swam in', 'came running', 'drove in', 'put in', 'bought'];
const FEWER_VI = ['bay đi', 'bay mất', 'bơi đi', 'chạy đi', 'chạy ra', 'lấy ra'];
const FEWER_EN = ['flew away', 'swam away', 'ran away', 'drove out', 'took out'];

function solvePictureStory(item: Grade1Item): void {
  const { sign, a, b } = picturePair(item);
  const vi = storyIn(item, 'vi');
  const en = storyIn(item, 'en');
  if (vi === 'Phép tính nào đúng với hình?') {
    check(en === 'Which sum goes with the picture?', 'the same question in English', item);
    const form = pictureChoice(item, sign, a, b);
    check(form === 'sum', 'asked for the sum', item);
    hintsAre(item, sign === '+' ? 'joinSum' : 'takeSum');
    return;
  }
  check(numbersIn(vi).join() === [a, b].join(), 'the story names the numbers', item);
  check(numbersIn(en).join() === [a, b].join(), 'the same numbers in English', item);
  if (sign === '+') {
    check(
      MORE_VI.some((words) => vi.includes(words)),
      `more come: ${vi}`,
      item,
    );
    check(
      MORE_EN.some((words) => en.includes(words)),
      `more come: ${en}`,
      item,
    );
    check(vi.includes('Có tất cả mấy'), 'asked how many in all', item);
    check(en.includes('How many altogether?'), 'asked how many in all in English', item);
    hintsAre(item, 'storyAdd');
  } else {
    check(
      FEWER_VI.some((words) => vi.includes(words)),
      `some go: ${vi}`,
      item,
    );
    check(
      FEWER_EN.some((words) => en.includes(words)),
      `some go: ${en}`,
      item,
    );
    check(vi.includes('Còn lại mấy'), 'asked how many are left', item);
    check(en.includes('How many are left?'), 'asked how many are left in English', item);
    hintsAre(item, a === b ? 'storyTakeNone' : 'storyTake');
  }
  typedIs(item, answerOf(sign, a, b));
}

const SKILLS: Readonly<Record<string, (item: Grade1Item) => void>> = {
  'g1-join-groups': solveJoinGroups,
  'g1-add-within-10': solveAddWithinTen,
  'g1-take-some-away': solveTakeSomeAway,
  'g1-take-within-10': solveTakeWithinTen,
  'g1-compare-sums': solveCompareSums,
  'g1-match-sums': solveMatchSums,
  'g1-picture-story': solvePictureStory,
};

describe('block 2 solved from the story, the picture and the buttons', () => {
  it('answers 300 seeds at every tier of stages 7 to 12, in both languages', () => {
    for (const [skillId, solve] of Object.entries(SKILLS))
      for (const tier of [1, 2, 3] as const)
        for (let seed = 1; seed <= 300; seed++) {
          const generator = WITHIN_TEN_GENERATORS[skillId];
          if (!generator) throw new Error(`no generator for ${skillId}`);
          solve(generator(mulberry32(seed * 31 + tier), tier));
        }
    expect([...seen].sort()).toEqual(Object.keys(HINTS).sort());
  });
});
