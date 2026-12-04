import { describe, expect, it } from 'vitest';
import type { EnglishScriptSlot } from '../english-types';
import type { ItemPlanner, PlannedRound } from './item-planner';
import { createScriptedPlanner, plannerForUnit } from './scripted-planner';

const SCRIPT: readonly EnglishScriptSlot[] = [
  { skillId: 'en-look-starter-colors', kind: 'listen-pick-picture' },
  { skillId: 'en-look-starter-colors', kind: 'listen-pick-picture' },
  { skillId: 'en-look-starter-numbers', kind: 'match-pairs' },
  { skillId: 'en-lwb-true-false', kind: 'true-false', trueFalseLayout: 'row' },
];

describe('scripted planner', () => {
  it('returns the script slots in order, even a repeat', () => {
    const planner = createScriptedPlanner(SCRIPT);
    const rounds: PlannedRound[] = [];
    let last: PlannedRound | null = null;
    for (let i = 0; i < SCRIPT.length; i++) {
      last = planner.next(last);
      rounds.push(last);
    }
    expect(rounds).toEqual(SCRIPT.map((slot) => ({ ...slot, source: 'own' })));
  });

  it('never plans a review round', () => {
    const planner = createScriptedPlanner(SCRIPT);
    for (let i = 0; i < 9; i++) expect(planner.next(null).source).toBe('own');
  });

  it('a unit with a script gets the scripted planner, any other unit the fallback', () => {
    const fallback: ItemPlanner = {
      next: () => ({ skillId: 'en-alphabet-order', kind: 'letter-pick', source: 'review' }),
    };
    const unit = { id: 'u', stage: 1, title: 'U', skillIds: [], words: [], items: [] };
    const scripted = plannerForUnit({ ...unit, script: SCRIPT }, () => fallback);
    expect(scripted.next(null)).toEqual({ ...SCRIPT[0], source: 'own' });
    expect(plannerForUnit(unit, () => fallback)).toBe(fallback);
  });

  it('an empty script throws like an empty skill pool', () => {
    expect(() => createScriptedPlanner([])).toThrow(/empty script/);
  });
});
