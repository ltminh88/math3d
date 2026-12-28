// Stage 21: one-step word problems whose numbers stay true to life — a class
// of 24 to 39, a sister in her teens, parents a child's parents' ages — and
// no column carries or borrows. The bar picture stands from the start at the
// first tier and comes with the second hint above it. The first tier asks
// the six joining and taking-away stories; the age stories join above it.
import { type Rng, randInt } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { type Grade1Generator, type Grade1Item, NO_PROMPT } from '../grade1-item';
import type { TwoPartBarScene } from '../pictures/grade1-scenes';
import { noBorrow, noCarry } from './shared';

type HintForm = 'join' | 'classGirls' | 'oranges' | 'pages' | 'younger' | 'older' | 'howMuchOlder';

interface Story {
  readonly key: string;
  readonly form: HintForm;
  /** Draws the two numbers of the story, already true to life and quiet in every column. */
  readonly draw: (rng: Rng) => readonly [number, number];
  readonly answer: (a: number, b: number) => number;
  readonly bar: (a: number, b: number) => TwoPartBarScene;
  readonly numbers: (a: number, b: number) => string;
}

const joinBar = (a: number, b: number): TwoPartBarScene => ({
  kind: 'g1-two-part-bar',
  mode: 'join',
  first: a,
  second: b,
  unknown: 'total',
});
const takeBar = (a: number, b: number): TwoPartBarScene => ({
  kind: 'g1-two-part-bar',
  mode: 'take',
  first: a - b,
  second: b,
  unknown: 'first',
});
const compareBar =
  (unknown: 'first' | 'second' | 'difference') =>
  (a: number, b: number): TwoPartBarScene => ({
    kind: 'g1-two-part-bar',
    mode: 'compare',
    first: a,
    second: b,
    unknown,
  });

/** Rejection drawing: ranges first, then the quiet-column rule. */
function drawn(
  rng: Rng,
  aRange: readonly [number, number],
  bRange: readonly [number, number],
  keep: (a: number, b: number) => boolean,
): readonly [number, number] {
  for (;;) {
    const a = randInt(rng, aRange[0], aRange[1]);
    const b = randInt(rng, bRange[0], bRange[1]);
    if (keep(a, b)) return [a, b];
  }
}

const STORIES: readonly Story[] = [
  {
    key: 'classGirlsBoys',
    form: 'join',
    draw: (rng) =>
      drawn(rng, [10, 29], [10, 29], (a, b) => a + b >= 24 && a + b <= 39 && noCarry(a, b)),
    answer: (a, b) => a + b,
    bar: joinBar,
    numbers: (a, b) => `${a}+${b}`,
  },
  {
    key: 'classGirls',
    form: 'classGirls',
    draw: (rng) => drawn(rng, [24, 39], [10, 29], (a, b) => a - b >= 10 && noBorrow(a, b)),
    answer: (a, b) => a - b,
    bar: (a, b) => ({
      kind: 'g1-two-part-bar',
      mode: 'join',
      first: a - b,
      second: b,
      unknown: 'first',
    }),
    numbers: (a, b) => `${a}−${b}`,
  },
  {
    key: 'gardenTrees',
    form: 'join',
    draw: (rng) => drawn(rng, [10, 60], [10, 60], noCarry),
    answer: (a, b) => a + b,
    bar: joinBar,
    numbers: (a, b) => `${a}+${b}`,
  },
  {
    key: 'treeOranges',
    form: 'oranges',
    draw: (rng) => drawn(rng, [25, 98], [10, 40], (a, b) => a - b >= 10 && noBorrow(a, b)),
    answer: (a, b) => a - b,
    bar: takeBar,
    numbers: (a, b) => `${a}−${b}`,
  },
  {
    key: 'bookPages',
    form: 'pages',
    draw: (rng) => drawn(rng, [24, 96], [10, 86], (a, b) => a - b >= 10 && noBorrow(a, b)),
    answer: (a, b) => a - b,
    bar: takeBar,
    numbers: (a, b) => `${a}−${b}`,
  },
  {
    key: 'pagesTwoDays',
    form: 'join',
    draw: (rng) => drawn(rng, [10, 30], [10, 30], noCarry),
    answer: (a, b) => a + b,
    bar: joinBar,
    numbers: (a, b) => `${a}+${b}`,
  },
  {
    key: 'sisterYounger',
    form: 'younger',
    draw: (rng) => drawn(rng, [12, 19], [2, 9], (a, b) => a - b >= 3 && noBorrow(a, b)),
    answer: (a, b) => a - b,
    bar: (a, b) => compareBar('second')(a, a - b),
    numbers: (a, b) => `${a}−${b}`,
  },
  {
    key: 'dadOlder',
    form: 'older',
    draw: (rng) => drawn(rng, [28, 45], [1, 6], noCarry),
    answer: (a, b) => a + b,
    bar: (a, b) => compareBar('first')(a + b, a),
    numbers: (a, b) => `${a}+${b}`,
  },
  {
    key: 'mumOlder',
    form: 'howMuchOlder',
    draw: (rng) => {
      const b = randInt(rng, 6, 9);
      for (;;) {
        const difference = randInt(rng, 22, 36);
        if (noBorrow(b + difference, b)) return [b + difference, b];
      }
    },
    answer: (a, b) => a - b,
    bar: compareBar('difference'),
    numbers: (a, b) => `${a}−${b}`,
  },
];

const HINTS: Readonly<Record<HintForm, readonly [string, string]>> = {
  join: ['lookBarParts', 'planJoinParts'],
  classGirls: ['lookClassGirls', 'planClassGirls'],
  oranges: ['lookOranges', 'planOranges'],
  pages: ['lookPages', 'planPages'],
  younger: ['lookYounger', 'planYounger'],
  older: ['lookOlder', 'planOlder'],
  howMuchOlder: ['lookHowMuchOlder', 'planHowMuchOlder'],
};

export const wordProblems100: Grade1Generator = (rng, tier: SkillTier): Grade1Item => {
  const pool = tier === 1 ? STORIES.slice(0, 6) : STORIES;
  const story = pool[randInt(rng, 0, pool.length - 1)] as Story;
  const [a, b] = story.draw(rng);
  const [look, plan] = HINTS[story.form];
  const bar = story.bar(a, b);
  return {
    skillId: 'g1-word-problems-100',
    tier,
    story: { key: story.key, params: { a, b } },
    steps: [{ kind: 'number', prompt: NO_PROMPT, answer: story.answer(a, b) }],
    work: [],
    ...(tier === 1 ? { scene: bar } : { hintScene: bar }),
    hints: [[{ key: look }, { key: plan }]],
    numbers: story.numbers(a, b),
  };
};
