// Block 1 solved from what the child sees: the story, the picture and the buttons, never
// the generator's own bookkeeping. Each question of 200 seeds at each of the three tiers is
// answered here by hand-written rules and compared with the answer the game marks right, so
// a question that asks one thing and marks another fails. The hints are checked against a
// hand-written table, both ways: every form of question carries its own two hints, and
// every row of the table is met in the sweep.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import type { Grade1Item } from '../grade1-item';
import { NUMBERS_TO_TEN_GENERATORS } from './numbers-to-ten-generators';

/** The two hints of each form of question, written out by hand. */
const HINTS: Readonly<Record<string, readonly [string, string]>> = {
  countThings: ['lookTouchEach', 'planLastNumber'],
  countFrame: ['lookFrame', 'planFrameRows'],
  countEmptyFrame: ['lookEmptyFrame', 'planNoneThere'],
  whichPicture: ['lookCountEachPicture', 'planPictureCount'],
  rowMore: ['lookCountRows', 'planPairUp'],
  rowFewer: ['lookCountRows', 'planPairUpFewer'],
  signsWithGroups: ['lookCountGroups', 'planSignPoints'],
  signsAlone: ['lookReadNumbers', 'planSignPoints'],
  underCloth: ['lookSeenPart', 'planCountOnToTotal'],
  splitTwoWays: ['lookCountOutFirst', 'planCountRest'],
  after: ['lookCountTo', 'planOneMore'],
  afterZero: ['lookZeroFirst', 'planOneMore'],
  before: ['lookCountBackFrom', 'planOneBack'],
  between: ['lookCountTo', 'planOneMore'],
  betweenZero: ['lookZeroFirst', 'planOneMore'],
  gapOnFromBefore: ['lookBeforeGap', 'planOnFromBefore'],
  gapBackFromBefore: ['lookBeforeGap', 'planBackFromBefore'],
  gapOnFromAfter: ['lookAfterGap', 'planOnFromAfter'],
  gapBackFromAfter: ['lookAfterGap', 'planBackFromAfter'],
  orderUp: ['lookSmallestCard', 'planCardsInOrder'],
  orderDown: ['lookBiggestCard', 'planCardsBackwards'],
};

const seen = new Set<string>();
let zeroSigns = 0;
let signQuestions = 0;
let equalSigns = 0;
let laterSigns = 0;
let sixNineTogether = 0;

function check(condition: boolean, what: string, item: Grade1Item): void {
  if (!condition) throw new Error(`${what}: ${JSON.stringify(item)}`);
}

/** The one button marked right is the one the solver picks, and no other button is it. */
function choiceIs(item: Grade1Item, step: number, solvedId: string): void {
  const one = item.steps[step];
  check(one?.kind === 'choice', 'a choice step', item);
  if (one?.kind !== 'choice') return;
  const right = one.options.filter((option) => option.correct);
  check(right.length === 1, 'exactly one right button', item);
  check(right[0]?.id === solvedId, `right button is ${solvedId}`, item);
  check(
    new Set(one.options.map((option) => option.id)).size === one.options.length,
    'no button twice',
    item,
  );
  const numbers = one.options.map((option) => Number(option.id));
  if (numbers.includes(6) && numbers.includes(9)) sixNineTogether++;
}

function numberIs(item: Grade1Item, step: number, solved: number): void {
  const one = item.steps[step];
  check(one?.kind === 'number', 'a number step', item);
  if (one?.kind === 'number') check(one.answer === solved, `answer is ${solved}`, item);
}

/** A step answered with a number or a choice of numbers, solved either way. */
function answerIs(item: Grade1Item, solved: number): void {
  if (item.steps[0]?.kind === 'number') numberIs(item, 0, solved);
  else choiceIs(item, 0, String(solved));
}

function hintsAre(item: Grade1Item, form: string, step = 0): void {
  seen.add(form);
  const want = HINTS[form];
  check(want !== undefined, `form ${form} is in the hint table`, item);
  const got = item.hints[step]?.map((hint) => hint.key);
  check(JSON.stringify(got) === JSON.stringify(want), `hints of ${form}`, item);
}

const param = (item: Grade1Item, name: string): number => Number(item.story.params?.[name]);

function solveCount(item: Grade1Item): void {
  if (item.story.key === 'whichPictureHas') {
    const asked = param(item, 'count');
    const step = item.steps[0];
    check(step?.kind === 'choice', 'pictures to choose from', item);
    if (step?.kind !== 'choice') return;
    for (const option of step.options) {
      const rows = String(option.label.params?.pictures ?? '').split('\n');
      // Five to a row, then the rest: the row of five is never lost.
      for (const row of rows.slice(0, -1))
        check(row.split(' ').length === 5, 'full rows of five pictures', item);
      const held = rows.join(' ').split(' ').filter(Boolean).length;
      check(option.correct === (held === asked), 'the picture holding the number asked', item);
      check(Number(option.id) === held, 'the button is the picture it shows', item);
    }
    hintsAre(item, 'whichPicture');
    return;
  }
  const scene = item.scene;
  check(scene?.kind === 'g1-things-to-count' || scene?.kind === 'g1-ten-frame', 'a picture', item);
  if (!scene || (scene.kind !== 'g1-things-to-count' && scene.kind !== 'g1-ten-frame')) return;
  const most = item.skillId === 'g1-count-to-5' ? 5 : 10;
  check(scene.count >= (most === 5 ? 1 : 0) && scene.count <= most, 'count in its range', item);
  if (scene.kind === 'g1-ten-frame') {
    check(item.story.key === 'howManyInFrame', 'the frame is asked about', item);
    check(10 - scene.count >= 0, 'empty cells are left in the frame', item);
    hintsAre(item, scene.count === 0 ? 'countEmptyFrame' : 'countFrame');
  } else {
    check(item.story.key === 'howMany', 'the things are asked about', item);
    check(scene.count > 0, 'nothing to count stands in a frame, not loose', item);
    hintsAre(item, 'countThings');
    check(
      item.hints[0]?.[0]?.params?.thing === item.story.params?.thing,
      'the hint names the things in the picture',
      item,
    );
  }
  answerIs(item, scene.count);
}

function solveMoreLess(item: Grade1Item): void {
  const scene = item.scene;
  check(scene?.kind === 'g1-two-rows', 'two rows', item);
  if (scene?.kind !== 'g1-two-rows') return;
  const fewer = item.story.key === 'whichRowFewer';
  check(fewer || item.story.key === 'whichRowMore', 'more or fewer is asked', item);
  const solved =
    scene.top === scene.bottom ? 'same' : scene.top > scene.bottom !== fewer ? 'top' : 'bottom';
  choiceIs(item, 0, solved);
  const step = item.steps[0];
  if (step?.kind === 'choice')
    check(
      JSON.stringify(step.options.map((option) => option.id)) ===
        JSON.stringify(['top', 'bottom', 'same']),
      'the row buttons stand in their order',
      item,
    );
  check(scene.top >= 1 && scene.bottom >= 1, 'neither row is empty', item);
  if (item.tier === 1) {
    check(Math.abs(scene.top - scene.bottom) !== 1, 'the first tier keeps rows apart', item);
    check(scene.bottomThing === undefined, 'one thing in both rows at first', item);
    check(scene.sparse === undefined, 'no sparse row at first', item);
  }
  check((scene.sparse !== undefined) === (item.tier === 3), 'a sparse row only at the top', item);
  hintsAre(item, fewer ? 'rowFewer' : 'rowMore');
}

function solveSigns(item: Grade1Item): void {
  const a = param(item, 'a');
  const b = param(item, 'b');
  check(item.story.key === 'compareNumbers', 'two numbers to compare', item);
  check(!(a === 0 && b === 0), 'zero never stands on both sides', item);
  signQuestions++;
  if (a === 0 || b === 0) zeroSigns++;
  if (item.tier > 1) {
    laterSigns++;
    if (a === b) equalSigns++;
  }
  choiceIs(item, 0, a > b ? 'more' : a < b ? 'less' : 'same');
  const step = item.steps[0];
  if (step?.kind === 'choice')
    check(
      JSON.stringify(step.options.map((option) => option.id)) ===
        JSON.stringify(['more', 'less', 'same']),
      'the signs stand >, <, =',
      item,
    );
  if (item.tier === 1) {
    const scene = item.scene;
    check(scene?.kind === 'g1-two-groups' && scene.mode === 'apart', 'two groups', item);
    if (scene?.kind === 'g1-two-groups')
      check(scene.first === a && scene.second === b, 'the groups are the numbers', item);
    hintsAre(item, 'signsWithGroups');
  } else {
    check(item.scene === undefined, 'the numbers stand alone later', item);
    hintsAre(item, 'signsAlone');
  }
}

const UNDER_CLOTH = [
  'apple',
  'orange',
  'banana',
  'strawberry',
  'carrot',
  'ball',
  'balloon',
  'car',
  'flower',
  'star',
];

function solveHowManyAnd(item: Grade1Item): void {
  if (item.tier === 1) {
    const total = param(item, 'total');
    const first = param(item, 'first');
    const scene = item.scene;
    check(scene?.kind === 'g1-two-groups' && scene.mode === 'hidden', 'a cloth', item);
    if (scene?.kind !== 'g1-two-groups') return;
    check(UNDER_CLOTH.includes(scene.thing), 'no animal lies under the cloth', item);
    check(scene.first === first, 'the part in sight is the part named', item);
    check(scene.first + scene.second === total, 'the two parts make the whole', item);
    answerIs(item, total - first);
    hintsAre(item, 'underCloth');
    return;
  }
  const total = param(item, 'total');
  const scene = item.scene;
  check(scene?.kind === 'g1-things-to-count' && scene.count === total, 'the whole group', item);
  const firsts: number[] = [];
  for (const [index, step] of item.steps.entries()) {
    check(step.kind === 'number', 'a typed split', item);
    if (step.kind !== 'number') continue;
    check(step.prompt.key === 'howManyAnd', 'a split is asked', item);
    check(Number(step.prompt.params?.total) === total, 'of the same whole', item);
    const first = Number(step.prompt.params?.first);
    firsts.push(first);
    check(first >= 1 && first < total, 'a part of the whole', item);
    check(first * 2 !== total, 'the hint never names the part asked for', item);
    numberIs(item, index, total - first);
    hintsAre(item, 'splitTwoWays', index);
    check(
      Number(item.hints[index]?.[0]?.params?.first) === first,
      'the hint counts out this split',
      item,
    );
  }
  check(firsts.length === 2 && firsts[0] !== firsts[1], 'two different splits', item);
}

function solveSequence(item: Grade1Item): void {
  const key = item.story.key;
  if (key === 'orderCards' || key === 'orderCardsBack') {
    const step = item.steps[0];
    check(step?.kind === 'order', 'cards to order', item);
    if (step?.kind !== 'order') return;
    const tiles = step.tiles.map((tile) => Number(tile.params?.n));
    check(new Set(tiles).size === tiles.length, 'no card twice', item);
    const down = key === 'orderCardsBack';
    const solved = [...tiles].sort((x, y) => (down ? y - x : x - y));
    check(JSON.stringify(tiles) !== JSON.stringify(solved), 'not dealt in order', item);
    check(
      JSON.stringify(step.answer.map((index) => tiles[index])) === JSON.stringify(solved),
      'the cards in the order asked',
      item,
    );
    hintsAre(item, down ? 'orderDown' : 'orderUp');
    return;
  }
  if (key === 'numberAfter' || key === 'numberBefore' || key === 'numberBetween') {
    const a = param(item, 'a');
    if (key === 'numberAfter') {
      check(a >= 0 && a <= 9, 'after a number to nine', item);
      numberIs(item, 0, a + 1);
      hintsAre(item, a === 0 ? 'afterZero' : 'after');
      if (a !== 0) check(Number(item.hints[0]?.[0]?.params?.a) === a, 'the hint counts to a', item);
    } else if (key === 'numberBefore') {
      check(a >= 1 && a <= 10, 'never the number before zero', item);
      numberIs(item, 0, a - 1);
      hintsAre(item, 'before');
      check(Number(item.hints[0]?.[0]?.params?.a) === a, 'the hint counts back from a', item);
    } else {
      check(param(item, 'b') === a + 2, 'one number stands between', item);
      numberIs(item, 0, a + 1);
      hintsAre(item, a === 0 ? 'betweenZero' : 'between');
    }
    return;
  }
  // A short run with one number missing, forwards or backwards.
  const shown: Record<string, readonly (readonly [number, number])[]> = {
    sequenceMissing: [
      [param(item, 'a'), 0],
      [param(item, 'b'), 1],
      [param(item, 'd'), 3],
    ],
    sequenceMissingMiddle: [
      [param(item, 'a'), 0],
      [param(item, 'c'), 2],
    ],
    sequenceMissingFirst: [
      [param(item, 'b'), 1],
      [param(item, 'c'), 2],
    ],
    sequenceMissingThree: [
      [param(item, 'a'), 0],
      [param(item, 'b'), 1],
    ],
  };
  const places = shown[key];
  check(places !== undefined, `a known form, not ${key}`, item);
  if (!places) return;
  const [first, firstPlace] = places[0] as readonly [number, number];
  const [second, secondPlace] = places[1] as readonly [number, number];
  const stepSize = (second - first) / (secondPlace - firstPlace);
  check(stepSize === 1 || stepSize === -1, 'the run steps by one', item);
  const missingPlace =
    key === 'sequenceMissingFirst'
      ? 0
      : key === 'sequenceMissingThree'
        ? 2
        : key === 'sequenceMissingMiddle'
          ? 1
          : 2;
  const solved = first + (missingPlace - firstPlace) * stepSize;
  for (const [value, place] of places)
    check(value === first + (place - firstPlace) * stepSize, 'every shown number fits', item);
  check(solved >= 0 && solved <= 10, 'the missing number is in the run', item);
  numberIs(item, 0, solved);
  const backwards = stepSize < 0;
  hintsAre(
    item,
    key === 'sequenceMissingFirst'
      ? backwards
        ? 'gapOnFromAfter'
        : 'gapBackFromAfter'
      : backwards
        ? 'gapBackFromBefore'
        : 'gapOnFromBefore',
  );
}

const SOLVERS: Readonly<Record<string, (item: Grade1Item) => void>> = {
  'g1-count-to-5': solveCount,
  'g1-count-to-10': solveCount,
  'g1-more-less': solveMoreLess,
  'g1-signs': solveSigns,
  'g1-how-many-and': solveHowManyAnd,
  'g1-number-sequence': solveSequence,
};

describe('block 1 solved from what the child sees', () => {
  it('marks the answer the story, picture and buttons give, 200 seeds by 3 tiers', () => {
    for (const [skillId, generate] of Object.entries(NUMBERS_TO_TEN_GENERATORS))
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 1; seed <= 200; seed++) {
          const item = generate(mulberry32(seed * 7919 + tier), tier);
          check(item.skillId === skillId, 'its own skill', item);
          SOLVERS[skillId]?.(item);
        }
    // The other way round the hint table: every form in it was met.
    expect([...seen].sort()).toEqual(Object.keys(HINTS).sort());
    // Zero is rare among the signs — at most one time in eight, counted over a
    // longer sweep so the share is steady — equality comes about a third of the
    // time later, and 6 still stands beside 9 among the slips.
    let zero = zeroSigns;
    let signs = signQuestions;
    const generateSigns = NUMBERS_TO_TEN_GENERATORS['g1-signs'];
    for (const tier of [1, 2, 3] as SkillTier[])
      for (let seed = 201; seed <= 2000; seed++) {
        const item = generateSigns?.(mulberry32(seed * 104729 + tier), tier);
        if (!item) continue;
        signs++;
        if (param(item, 'a') === 0 || param(item, 'b') === 0) zero++;
      }
    expect(zero / signs).toBeLessThan(1 / 8);
    expect(equalSigns / laterSigns).toBeGreaterThan(0.2);
    expect(equalSigns / laterSigns).toBeLessThan(0.45);
    expect(sixNineTogether).toBeGreaterThan(20);
  });
});
