import { describe, expect, it } from 'vitest';
import { VALUE_CHECK_UNITS } from './look-wb-kind-support';
import { VALUE_CHECK_SCENE_SETS, valueCheckSceneSet } from './look-wb-value-check';

describe('value-check scene sets', () => {
  it('schedules exactly the nine approved units', () => {
    expect([...VALUE_CHECK_UNITS]).toEqual([1, 2, 3, 5, 6, 7, 9, 10, 11]);
    expect(Object.keys(VALUE_CHECK_SCENE_SETS).map(Number)).toEqual([1, 2, 3, 5, 6, 7, 9, 10, 11]);
  });

  it('gives every unit at least 3 scenes of one side and 6 of the other', () => {
    for (const unit of VALUE_CHECK_UNITS) {
      const set = valueCheckSceneSet(unit);
      expect(set.a.length, `u${unit} a`).toBeGreaterThanOrEqual(3);
      expect(set.b.length, `u${unit} b`).toBeGreaterThanOrEqual(6);
      expect(new Set([...set.a, ...set.b]).size).toBe(set.a.length + set.b.length);
    }
  });

  it('names every scene with a neutral code and nothing else', () => {
    for (const unit of VALUE_CHECK_UNITS) {
      const set = valueCheckSceneSet(unit);
      for (const id of set.a) expect(id).toMatch(new RegExp(`^u${unit}-a-\\d+$`));
      for (const id of set.b) expect(id).toMatch(new RegExp(`^u${unit}-b-\\d+$`));
    }
  });

  it('has no set for an unscheduled unit', () => {
    for (const unit of [0, 4, 8, 12, 13]) {
      expect(() => valueCheckSceneSet(unit), `u${unit}`).toThrow();
    }
  });
});
