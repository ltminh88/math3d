// Scripted planner (pure): a unit with a `script` plays its slots in order — the workbook's
// lesson rhythm — with no Leitner ordering, no no-repeat rule and no auto-review rounds.
// A run longer than the script wraps around.
import type { EnglishScriptSlot, EnglishUnit } from '../english-types';
import type { ItemPlanner } from './item-planner';

export function createScriptedPlanner(script: readonly EnglishScriptSlot[]): ItemPlanner {
  if (script.length === 0) throw new Error('createScriptedPlanner: empty script');
  let round = 0;
  return {
    next() {
      const slot = script[round % script.length] as EnglishScriptSlot;
      round += 1;
      return {
        skillId: slot.skillId,
        kind: slot.kind,
        source: 'own',
        ...(slot.pictureFill ? { pictureFill: true } : {}),
        ...(slot.trueFalseLayout ? { trueFalseLayout: slot.trueFalseLayout } : {}),
        ...(slot.ownFallback ? { ownFallback: slot.ownFallback } : {}),
        ...(slot.valueCheckUnit ? { valueCheckUnit: slot.valueCheckUnit } : {}),
        ...(slot.extraKind ? { extraKind: slot.extraKind } : {}),
      };
    },
  };
}

/** The run's planner: the unit's script when it has one, else `fallback` (Leitner + review). */
export function plannerForUnit(unit: EnglishUnit, fallback: () => ItemPlanner): ItemPlanner {
  return unit.script ? createScriptedPlanner(unit.script) : fallback();
}
