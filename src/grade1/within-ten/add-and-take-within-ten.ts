// "4 + 3 = ?" and "8 − 3 = ?", typed by the child. The first tier asks what comes out; later ones
// hide a number of the sum itself: "3 + ? = 7". The hints go from the ten fingers to counting on.
import type { SkillTier } from '../../learning/skill-tiers';
import type { PromptRef } from '../../reasoning/reasoning-types';
import {
  type Grade1Generator,
  type Grade1Item,
  type Grade1StepHints,
  NO_PROMPT,
} from '../grade1-item';
import { pairToAdd, pairToTake } from './pairs-within-ten';

const MISSING_SHARE: Readonly<Record<SkillTier, number>> = { 1: 0, 2: 0.5, 3: 0.85 };

interface Question {
  readonly story: PromptRef;
  readonly answer: number;
  readonly hints: Grade1StepHints;
  readonly sum: string;
  readonly rare: boolean;
}

/** The sum behind a question, whichever of its numbers is missing; one with a zero is rare. */
const behind = (a: number, sign: '+' | '−', b: number): Pick<Question, 'sum' | 'rare'> => ({
  sum: `${a}${sign}${b}`,
  rare: a === 0 || b === 0 || (sign === '−' && a === b),
});

const typed = (skillId: string, tier: SkillTier, question: Question): Grade1Item => ({
  skillId,
  tier,
  story: question.story,
  steps: [{ kind: 'number', prompt: NO_PROMPT, answer: question.answer }],
  work: [],
  hints: [question.hints],
  sum: question.sum,
  rare: question.rare,
});

function sumOf(a: number, b: number): Question {
  const withZero = a === 0 || b === 0;
  const params = { a: Math.max(a, b), b: Math.min(a, b) };
  return {
    ...behind(a, '+', b),
    story: { key: 'addUp', params: { a, b } },
    answer: a + b,
    hints: withZero
      ? [{ key: 'lookNothing' }, { key: 'planAddNothing' }]
      : [
          { key: 'lookFingersAdd', params: { a, b } },
          { key: 'planCountOn', params },
        ],
  };
}

/** "3 + ? = 7" */
function secondOf(a: number, hidden: number): Question {
  const params = { a, c: a + hidden };
  return {
    ...behind(a, '+', hidden),
    story: { key: 'addMissing', params },
    answer: hidden,
    hints: [
      { key: 'lookFingersMore', params },
      { key: hidden === 0 ? 'planAlreadyThere' : 'planCountUpTo', params },
    ],
  };
}

/** "? + 4 = 7" */
function firstOf(hidden: number, b: number): Question {
  const c = hidden + b;
  return {
    ...behind(hidden, '+', b),
    story: { key: 'addFirstMissing', params: { b, c } },
    answer: hidden,
    hints: [
      { key: 'lookFingersFold', params: { a: c, b } },
      { key: 'planSwap', params: { b, c } },
    ],
  };
}

export const addWithinTen: Grade1Generator = (rng, tier) => {
  const { a, b } = pairToAdd(rng);
  // Where there is a zero, the zero is what is missing: "0 + ? = 4" gives nothing to start from.
  const known = b === 0 || a === 0 ? a + b : a;
  const hidden = a + b - known;
  if (known === 0 || rng() >= MISSING_SHARE[tier])
    return typed('g1-add-within-10', tier, sumOf(a, b));
  const question = tier === 3 && rng() < 0.4 ? firstOf(hidden, known) : secondOf(known, hidden);
  return typed('g1-add-within-10', tier, question);
};

function differenceOf(a: number, b: number): Question {
  const params = { a, b };
  return {
    ...behind(a, '−', b),
    story: { key: 'takeAway', params },
    answer: a - b,
    hints:
      b === 0
        ? [{ key: 'lookNothing' }, { key: 'planTakeNothing' }]
        : a === b
          ? [{ key: 'lookFoldAll', params }, { key: 'planTakeAll' }]
          : [
              { key: 'lookFingersFold', params },
              { key: 'planStepBack', params },
            ],
  };
}

/** "8 − ? = 5" */
function goneOf(a: number, hidden: number): Question {
  const params = { a, c: a - hidden };
  return {
    ...behind(a, '−', hidden),
    story: { key: 'takeMissing', params },
    answer: hidden,
    hints: [
      { key: params.c === 0 ? 'lookFingersLeaveNone' : 'lookFingersLeave', params },
      { key: hidden === 0 ? 'planStillThere' : 'planStepsBetween', params },
    ],
  };
}

export const takeWithinTen: Grade1Generator = (rng, tier) => {
  const { a, b } = pairToTake(rng);
  const missing = a > 0 && rng() < MISSING_SHARE[tier];
  return typed('g1-take-within-10', tier, missing ? goneOf(a, b) : differenceOf(a, b));
};
