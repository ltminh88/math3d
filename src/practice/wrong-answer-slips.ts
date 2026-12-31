// The last lane of the wrong-answer explanations: no rule of the skill knew this answer, but the
// chosen button names the slip behind it. The tables lie beside this file, one per part of the
// maths; a slip that is only "close by" has no entry on purpose, there is nothing true to say.
import type { WrongAnswerContext, WrongAnswerExplanation } from './wrong-answer-explanation';
import type { Slip, SlipTable } from './wrong-answer-slip-types';
import { MEASURE_SLIPS } from './wrong-answer-slips-measures';
import { NUMBER_SLIPS } from './wrong-answer-slips-numbers';
import { PERIMETER_AREA_SLIPS } from './wrong-answer-slips-perimeter-area';
import { SHAPE_SLIPS } from './wrong-answer-slips-shapes';
import { STORY_SLIPS } from './wrong-answer-slips-stories';
import { TIME_SLIPS } from './wrong-answer-slips-time';

const TABLES: readonly SlipTable[] = [
  NUMBER_SLIPS,
  TIME_SLIPS,
  SHAPE_SLIPS,
  PERIMETER_AREA_SLIPS,
  MEASURE_SLIPS,
  STORY_SLIPS,
];

const NONE = {};

function numberOn(label: { readonly params?: Readonly<Record<string, number | string>> }): number {
  const n = label.params?.n;
  return typeof n === 'number' ? n : Number.NaN;
}

function slipOf(ctx: WrongAnswerContext): Slip | null {
  const { step, option, item } = ctx;
  if (step.kind !== 'choice' || !option) return null;
  const right = step.options.find((o) => o.correct);
  if (!right) return null;
  return {
    story: item.story.key,
    params: item.story.params ?? NONE,
    asked: step.prompt.params ?? NONE,
    wrongLabel: option.label,
    rightLabel: right.label,
    wrong: numberOn(option.label),
    right: numberOn(right.label),
    ctx,
  };
}

export function explainSlip(ctx: WrongAnswerContext): WrongAnswerExplanation | null {
  const kind = ctx.option?.misconception;
  if (!kind) return null;
  // "word_7" asks for one seventh in words: the fraction's own number is not a form of its own.
  const form = ctx.step.prompt.key.replace(/^word_\d+$/, 'word');
  const says = TABLES.map((table) => table[kind]?.[form]).find((entry) => entry !== undefined);
  if (!says) return null;
  if (typeof says === 'string') return { key: says };
  const slip = slipOf(ctx);
  const said = slip && says(slip);
  return typeof said === 'string' ? { key: said } : said;
}
