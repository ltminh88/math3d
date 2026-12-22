// Hint rungs 2-3 for a dialog skill that has no entry in the reasoning hint table (pure), picked
// by the skill's catalog family: geometry has the valley definitions and a next step for each
// question, measurement the workshop ladder, and every other family a neutral line (time picks its
// lines in time-form-hints.ts). The expression ladder stays with the skills that really work out a
// written expression.
import type { GeoItem } from '../../geometry/geo-scene-types';
import { defineStrings } from '../../i18n/i18n';
import { skillEntry } from '../../learning/skill-catalog';
import type { PracticeItem } from '../../practice/practice-scene';
import { valleyHint } from '../valley/valley-hints';
import { VALLEY_KIND } from '../valley/valley-round-plan';
import { valleyStrings, valleyText } from '../valley/valley-strings';
import { workshopHintStrings } from '../workshop/workshop-hint-strings';
import { workshopHintText } from '../workshop/workshop-hint-text';
import type { WorkshopHintItem } from '../workshop/workshop-hints';
import { geometryFormHint } from './geometry-form-hints';
import { trm } from './mixed-hint-strings';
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

function geometryHint(item: PracticeItem, rung: 2 | 3, stepIndex: number): string {
  const own = geometryFormHint(item, rung, stepIndex);
  if (own) return trm(own);
  if (rung === 3) return trr('planGeo');
  if (item.skillId in VALLEY_KIND)
    return valleyText(valleyStrings(defineStrings), valleyHint(item as GeoItem, 2).key);
  return trr(GEOMETRY_LOOK[item.skillId] ?? 'lookAny');
}

/**
 * The workshop ladder, through the shared guard: a rung 3 partial step that
 * states the step's own answer (a trivial given) falls back to the rung 2
 * rule, here and in the workshop level alike.
 */
function measurementHint(item: PracticeItem, rung: 2 | 3, stepIndex: number): string {
  const hs = workshopHintStrings(defineStrings);
  return workshopHintText(item as WorkshopHintItem, rung, stepIndex, (ref) =>
    hs(ref.key as never, ref.params),
  );
}

/** Rung 2 (the rule) or rung 3 (a next step) for an item outside the reasoning table. */
export function familyHint(item: PracticeItem, rung: 2 | 3, stepIndex: number): string {
  switch (skillEntry(item.skillId)?.family) {
    case 'geometry':
      return geometryHint(item, rung, stepIndex);
    case 'measurement': {
      if (!item.scene) break;
      return measurementHint(item, rung, stepIndex);
    }
  }
  return trr(rung === 2 ? 'lookAny' : 'planAny');
}
