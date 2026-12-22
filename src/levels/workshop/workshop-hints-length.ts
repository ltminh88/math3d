// Rung 2 of the length questions (pure): the unit ladder is the rule only when a unit changes.
import type { PromptRef } from '../../reasoning/reasoning-types';
import type { WorkshopHintItem } from './workshop-hints';

export function lengthRule(item: WorkshopHintItem, promptKey: string): PromptRef {
  const { key, params = {} } = item.story;
  if (promptKey === 'lenPickUnit') return { key: 'h2PickUnit', params: { n: params.n as number } };
  const oneUnit =
    key.startsWith('lenUnitExpr') || (params.ua !== undefined && params.ua === params.ub);
  return { key: item.skillId === 'meas-len-add-sub' && oneUnit ? 'h2SameUnit' : 'h2Ladder' };
}
