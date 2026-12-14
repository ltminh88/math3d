// Hint rungs 2-3 for a dialog skill that has no entry in the reasoning hint table (pure), picked
// by the skill's catalog family: geometry reuses the valley definitions, measurement the workshop
// ladder, time its own clock / calendar lines, and every other family a neutral line. The
// expression ladder stays with the skills that really work out a written expression.
import type { GeoItem } from '../../geometry/geo-scene-types';
import { defineStrings } from '../../i18n/i18n';
import { skillEntry } from '../../learning/skill-catalog';
import { renderMeasurementPrompt } from '../../measurement/measurement-strings';
import type { PracticeItem } from '../../practice/practice-scene';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import { valleyHint } from '../valley/valley-hints';
import { VALLEY_KIND } from '../valley/valley-round-plan';
import { valleyStrings, valleyText } from '../valley/valley-strings';
import { workshopHintStrings } from '../workshop/workshop-hint-strings';
import { type WorkshopHintItem, workshopHint } from '../workshop/workshop-hints';
import { type ReasoningStringKey, trr } from './reasoning-round-strings';

/** Arithmetic skills whose item is a written chain of operations ("a × b + c"). */
const EXPRESSION_CHAINS: ReadonlySet<string> = new Set([
  'add-sub-1000-chain',
  'mul-chain-operators',
]);

export const usesExpressionHints = (skillId: string): boolean =>
  skillId.startsWith('expr-') || EXPRESSION_CHAINS.has(skillId);

const GEOMETRY_LOOK: Readonly<Record<string, ReasoningStringKey>> = {
  'geo-polyline-length': 'lookPolyline',
  'geo-collinear': 'lookCollinear',
};

const TIME_LOOK: Readonly<Record<string, ReasoningStringKey>> = {
  'clock-elapsed-minutes': 'lookElapsed',
  'months-days-count': 'lookCalendar',
  'calendar-weekday': 'lookCalendar',
  'calendar-days-between': 'lookCalendar',
  'time-unit-convert': 'lookTimeUnit',
};

function geometryHint(item: PracticeItem, rung: 2 | 3): string {
  if (rung === 3) return trr('planGeo');
  if (item.skillId in VALLEY_KIND)
    return valleyText(valleyStrings(defineStrings), valleyHint(item as GeoItem, 2).key);
  return trr(GEOMETRY_LOOK[item.skillId] ?? 'lookAny');
}

function timeHint(skillId: string, rung: 2 | 3): string {
  const look = TIME_LOOK[skillId] ?? 'lookClock';
  if (rung === 2) return trr(look);
  return trr(look === 'lookClock' ? 'planClock' : 'planAny');
}

/** Standalone numbers in a line, thousands groups included ("7 726", "7,726"). */
const numbersIn = (text: string): number[] =>
  (text.match(/[0-9]{1,3}(?:[ \u00A0\u2009\u202F,][0-9]{3})+|[0-9]+/g) ?? []).map((token) =>
    Number(token.replace(/[^0-9]/g, '')),
  );

/**
 * A measurement partial step can state the step's own answer when a given is
 * trivial ("Tính 1 × 1 nhé" for an area of 1, "Mỗi vạch nhỏ là 5 độ" for a
 * reading of 5): the child copies it instead of working. Those fall back to
 * the rung 2 rule. A number already stated in the question, or found as an
 * earlier step's answer, is on screen either way, so the hint stays.
 */
function measurementHint(item: PracticeItem, rung: 2 | 3, stepIndex: number): string {
  const hs = workshopHintStrings(defineStrings);
  const text = (r: 2 | 3) => {
    const ref = workshopHint(item as WorkshopHintItem, r, stepIndex);
    return hs(ref.key as never, ref.params);
  };
  if (rung === 2) return text(2);
  const steps = playableSteps(item);
  const step = steps[stepIndex];
  if (step?.kind !== 'number' || !Number.isInteger(step.answer)) return text(3);
  const onScreen = new Set([
    ...numbersIn(renderMeasurementPrompt(step.prompt)),
    ...steps.slice(0, stepIndex).flatMap((s) => (s.kind === 'number' ? [s.answer] : [])),
  ]);
  const partial = text(3);
  return numbersIn(partial).includes(step.answer) && !onScreen.has(step.answer) ? text(2) : partial;
}

/** Rung 2 (the rule) or rung 3 (a next step) for an item outside the reasoning table. */
export function familyHint(item: PracticeItem, rung: 2 | 3, stepIndex: number): string {
  switch (skillEntry(item.skillId)?.family) {
    case 'geometry':
      return geometryHint(item, rung);
    case 'measurement': {
      if (!item.scene) break;
      return measurementHint(item, rung, stepIndex);
    }
    case 'time':
      return timeHint(item.skillId, rung);
  }
  return trr(rung === 2 ? 'lookAny' : 'planAny');
}
