// A typed hour past twelve on the full-hours clock: the child has counted on past the 12, so
// the remark says the clock starts again from 1. Other wrong hours keep the plain sentence.
import type { WrongAnswerContext, WrongAnswerExplanation } from './wrong-answer-explanation';

export function explainFullHour(ctx: WrongAnswerContext): WrongAnswerExplanation | null {
  if (ctx.step.kind !== 'number' || (ctx.wrongNumber ?? 0) <= 12) return null;
  return { key: 'fullHourPastTwelve' };
}
