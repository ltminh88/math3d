// Hint rungs 2-3 picked by what the question asks (pure), for skills that ask several kinds of
// question: the skill's one rule would fit only some of them. Null when the skill's rule fits.
import { skillEntry } from '../../learning/skill-catalog';
import type { PracticeItem } from '../../practice/practice-scene';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import { type ArithmeticRungs, arithmeticFormHint } from './arithmetic-form-hints';
import { type ExpressionRungs, expressionFormHint } from './expression-form-hints';
import { type MixedRungs, mixedFormHint } from './mixed-form-hints';
import { type NumberRungs, numberFormHint } from './number-form-hints';
import { readAndBuyFormHint } from './read-and-buy-form-hints';
import type { ReasoningStringKey } from './reasoning-round-strings';

type Rungs = ArithmeticRungs | ExpressionRungs | MixedRungs | NumberRungs;
type ReasoningRungs = readonly [look: ReasoningStringKey, plan: ReasoningStringKey];
type PromptParams = PracticeItem['story']['params'];

const DIGITAL_ORDER: ReasoningRungs = ['lookDigitalOrder', 'planDigitalOrder'];
const HOURS_24: ReasoningRungs = ['look24h', 'plan24h'];

/** Time questions, by the prompt of the child's step. */
const TIME_BY_PROMPT: Readonly<Record<string, ReasoningRungs>> = {
  askStartTime: ['lookElapsedBack', 'planAny'],
  askClockKem: ['lookKem', 'planKemRead'],
  askSetClockKem: ['lookKem', 'planKemSet'],
  askSetClock: ['lookClock', 'planSetClock'],
  askSetClockHour: ['lookClock', 'planSetClock'],
  askOrder: DIGITAL_ORDER,
  askOrderDay: DIGITAL_ORDER,
  askMonthDays: ['lookMonthLength', 'planMonthLength'],
};

/** The same "Đồng hồ chỉ mấy giờ?" wants a 24-hour time once the story names a part of the day. */
const TIME_BY_STORY: Readonly<Record<string, ReasoningRungs>> = {
  sangChieuStoryMorning: HOURS_24,
  sangChieuStoryAfternoon: HOURS_24,
  sangChieuStoryEvening: HOURS_24,
  roman24Story: HOURS_24,
};

function timeRungs(ask: string, story: string, params: PromptParams): ReasoningRungs | null {
  // Unit pairs week-day and year-month; hours and minutes keep the skill's own rule.
  if (/^conv.+_(wd|ym)$/.test(story)) return ['lookWeekYear', 'planAny'];
  // The knuckles do not give the length of February: its year does.
  if (ask === 'askMonthDays' && params?.m === 2) return ['lookFebruary', 'planLeapYear'];
  return TIME_BY_PROMPT[ask] ?? TIME_BY_STORY[story] ?? null;
}

/** `? : n = q` misses the dividend, `p : ? = q` the divisor; a product misses a factor. */
function missingNumberRungs(ask: string, text: string): ReasoningRungs | null {
  // "? × 5 = 21 + 35": the side without "?" is worked out first.
  if (ask === 'askPart') return ['lookOtherSide', 'planAny'];
  if (text.startsWith('? : ')) return ['lookFindDividend', 'planUnknown'];
  if (text.includes(' : ? ')) return ['lookFindDivisor', 'planUnknown'];
  return null;
}

export function questionFormHint(item: PracticeItem, stepIndex: number): Rungs | null {
  const ask = playableSteps(item)[stepIndex]?.prompt.key ?? '';
  const { key: story, params } = item.story;
  if (skillEntry(item.skillId)?.family === 'time') return timeRungs(ask, story, params);
  if (item.skillId === 'unknown-mul-div')
    return missingNumberRungs(ask, String(params?.text ?? ''));
  if (item.skillId.startsWith('expr-')) return expressionFormHint(item, stepIndex);
  // Only + and − in the sum: no brackets, and nothing to multiply first.
  if (item.skillId === 'add-sub-1000-chain' && story === 'chainCalc')
    return ['lookLeftToRight', 'planExpr'];
  return (
    arithmeticFormHint(item, stepIndex) ??
    mixedFormHint(item, stepIndex) ??
    readAndBuyFormHint(item, stepIndex) ??
    numberFormHint(item, stepIndex)
  );
}
