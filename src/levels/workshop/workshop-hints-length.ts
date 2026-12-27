// Rungs 2 and 3 of the length questions (pure). The unit ladder is the rule only when a unit
// changes. Length items reuse the shared 'askNumber' question, so they never take the cm/mm steps
// of workshop-hints.ts, which would name the wrong units.
import type { PromptRef } from '../../reasoning/reasoning-types';
import type { WorkshopHintItem } from './workshop-hints';

/** The lengths of the story, and the one asked for, are all in the same unit. */
function inOneUnit({ story: { key, params = {} } }: WorkshopHintItem): boolean {
  return key.startsWith('lenUnitExpr') || (params.ua !== undefined && params.ua === params.ub);
}

export function lengthHint(item: WorkshopHintItem, rung: 2 | 3, asked: PromptRef): PromptRef {
  if (asked.key === 'lenPickUnit')
    return rung === 2
      ? { key: 'h2PickUnit', params: { n: item.story.params?.n as number } }
      : { key: 'h3PickUnit' };
  if (item.skillId !== 'meas-len-add-sub') return { key: rung === 2 ? 'h2Ladder' : 'h3Ladder' };
  if (inOneUnit(item)) return { key: rung === 2 ? 'h2SameUnit' : 'h3JoinOrCut' };
  return rung === 2
    ? { key: 'h2Ladder' }
    : { key: 'h3OneUnitFirst', params: { to: asked.params?.to as string } };
}
