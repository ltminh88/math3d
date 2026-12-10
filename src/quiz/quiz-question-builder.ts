// Builds one 3-choice quiz question from a fact: the expression choices on the bridge, the
// table forms in practice (which-fact, compare-sign, find-factor, count-on, groups). Moved
// here from learning-quiz-adapter.ts so that file stays under two hundred lines.
import type { DistractorContext } from '../learning/distractor-classes';
import { pickDistractors, placeAnswer } from '../learning/distractor-picker';
import { expressionChoice } from '../learning/expression-choice';
import type { FactKey } from '../learning/fact-key';
import type { FactStat } from '../learning/learning-types';
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { Question, QuizMode } from './question-types';
import {
  nearFactorDistractors,
  orientTableFact,
  pickTableForm,
  TABLE_GROUP_NOUN_COUNT,
  type TableQuestionForm,
} from './table-question-forms';
import { buildCompareSign, buildWhichFact } from './table-question-new-forms';

export interface QuizQuestionContext {
  mode: QuizMode;
  table: number;
  stat?: FactStat;
  /** Form fingerprints the previous run of this lesson / daily and this run showed (practice mode). */
  avoid?: readonly number[];
}

const evaluate = (expression: string): number => {
  const [x, op, y] = expression.split(' ');
  return op === '+' ? Number(x) + Number(y) : Number(x) * Number(y);
};

export function buildQuizQuestion(key: FactKey, ctx: QuizQuestionContext, rng: Rng): Question {
  const [a, b] = orientTableFact(key, ctx.table, rng);
  const product = a * b;
  const review = (ctx.stat?.attempts ?? 0) > 0 && ctx.stat?.box === 1;
  if (ctx.mode === 'bridge') {
    const choice = expressionChoice(key, a, b, rng);
    const options = choice.expressions.map((e) => ({
      value: evaluate(e),
      label: e.replace(' x ', ' × '),
    }));
    return { id: `m${a}_${b}`, factKey: key, a, b, answer: product, options, review };
  }
  // Practice mode (R188): the same fact shows in several forms; the box gates
  // the hard forms and the fact's `seen` list keeps the just-shown form away.
  const box = ctx.stat?.box ?? 1;
  const form: TableQuestionForm = pickTableForm('mul', box, b, key, ctx.stat?.seen, rng, ctx.avoid);
  // The two new forms build their own answer + options.
  if (form === 'which-fact') {
    const built = buildWhichFact('mul', a, b, rng);
    return {
      id: `m${a}_${b}`,
      factKey: key,
      a,
      b,
      answer: built.answer,
      options: built.options,
      review,
      form,
      c: product,
    };
  }
  if (form === 'compare-sign') {
    const built = buildCompareSign(product, rng);
    return {
      id: `m${a}_${b}`,
      factKey: key,
      a,
      b,
      answer: built.answer,
      options: built.options,
      review,
      form,
      c: product,
      compareTo: built.compareTo,
    };
  }
  const errorBank = ctx.stat?.errs ?? [];
  let ask: number;
  let distractors: number[];
  let nounIndex: number | undefined;
  if (form === 'find-factor-a' || form === 'div-link') {
    ask = a;
    distractors = nearFactorDistractors(ask, b, rng);
  } else if (form === 'find-factor-b') {
    ask = b;
    distractors = nearFactorDistractors(ask, a, rng);
  } else if (form === 'count-on') {
    ask = product;
    distractors = [(b - 1) * a, (b + 1) * a];
  } else {
    ask = product;
    if (form === 'groups') nounIndex = randInt(rng, 0, TABLE_GROUP_NOUN_COUNT - 1);
    distractors = pickThreeChoiceDistractors(
      { factKey: key, a, b, answer: product, errorBank },
      rng,
    );
  }
  const { choices } = placeAnswer(ask, distractors, rng);
  const options = choices.map((value) => ({ value, label: String(value) }));
  return {
    id: `m${a}_${b}`,
    factKey: key,
    a,
    b,
    answer: ask,
    options,
    review,
    form,
    c: product,
    nounIndex,
  };
}

/**
 * Two distractors for a 3-choice question. pickDistractors keeps the answer off both extremes of
 * four options; dropping one of three uniformly would leave it in the middle 2/3 of the time, so
 * the drop is weighted to make smallest / middle / largest about equally likely.
 */
export function pickThreeChoiceDistractors(ctx: DistractorContext, rng: Rng): number[] {
  const three = pickDistractors(ctx, rng, 3);
  // A personal error (the child's own past wrong answer for this fact) is the
  // point of the error bank: never drop it when a non-personal distractor can
  // go instead. Falls back to the full set when all three are personal.
  const droppable = three.filter((n) => !ctx.errorBank.includes(n));
  const pool = droppable.length > 0 ? droppable : three;
  const below = pool.filter((n) => n < ctx.answer);
  const above = pool.filter((n) => n > ctx.answer);
  let drop: number;
  if (below.length === 0 || above.length === 0) drop = pick(rng, pool);
  else if (below.length === 1) drop = rng() < 2 / 3 ? (below[0] as number) : pick(rng, above);
  else drop = rng() < 2 / 3 ? (above[0] as number) : pick(rng, below);
  return three.filter((n) => n !== drop);
}
