// Which explainer looks at a wrong answer when only the skill is known: the typed numbers and the
// questions whose confusions need the whole question to be told apart.
import { explainArea } from './wrong-answer-area';
import { explainCarry } from './wrong-answer-carry';
import { explainClock } from './wrong-answer-clock';
import { explainData } from './wrong-answer-data';
import type { WrongAnswerContext, WrongAnswerExplanation } from './wrong-answer-explanation';
import { explainFraction } from './wrong-answer-fraction';
import { explainFullHour } from './wrong-answer-full-hour';
import { explainKilogram } from './wrong-answer-kilogram';
import { explainMidpoint } from './wrong-answer-midpoint';
import { explainMoney } from './wrong-answer-money';
import { explainRemainder } from './wrong-answer-remainder';
import { explainTimesReduceNumber } from './wrong-answer-times-signs';
import { explainTwoStep } from './wrong-answer-two-step';
import { explainUnknown } from './wrong-answer-unknown';

type Explainer = (ctx: WrongAnswerContext) => WrongAnswerExplanation | null;

const SKILLS_OF: readonly (readonly [Explainer, readonly string[]])[] = [
  [explainTimesReduceNumber, ['times-more-vs-times']],
  [explainTwoStep, ['wp-times-then-sub', 'wp-divide-then-sub']],
  [explainMidpoint, ['geo-midpoint-length']],
  [explainArea, ['meas-area-count', 'meas-area-equal']],
  [explainKilogram, ['meas-kg-read']],
  [explainFullHour, ['g1-hours-on-the-clock']],
  [explainFraction, ['fraction-wp', 'fraction-of-set-number', 'fraction-of-set-circle']],
  [
    explainClock,
    ['roman-clock-hour', 'clock-sang-chieu-24h', 'clock-read-5min', 'clock-read-minute'],
  ],
  [explainMoney, ['money-change-back', 'money-total-notes', 'money-pick-notes', 'money-wp']],
  [
    explainData,
    [
      'tally-count',
      'table-read',
      'table-max-min',
      'table-sums',
      'table-fill-missing',
      'chance-bag',
      'chance-dice',
    ],
  ],
  [
    explainCarry,
    [
      'add-sub-1000',
      'add-sub-1000-wp',
      'add-sub-10000-wp',
      'add-sub-100000-wp',
      'add-sub-1000-chain',
      'add-4digit',
      'sub-4digit',
      'add-5digit',
      'sub-5digit',
      'add-sub-find-error',
      'add-missing-digit',
      'add-sub-column',
    ],
  ],
  [
    explainRemainder,
    [
      'div-2d-1d-remainder',
      'div-3d-1d-remainder',
      'div-4d-1d-remainder',
      'div-5d-1d-remainder',
      'div-rem-floor',
      'div-rem-ceil',
    ],
  ],
];

const EXPLAINER: ReadonlyMap<string, Explainer> = new Map(
  SKILLS_OF.flatMap(([explain, skills]) => skills.map((skill) => [skill, explain] as const)),
);

export function explainBySkill(ctx: WrongAnswerContext): WrongAnswerExplanation | null {
  if (ctx.skillId.startsWith('unknown-')) return explainUnknown(ctx);
  return EXPLAINER.get(ctx.skillId)?.(ctx) ?? null;
}
