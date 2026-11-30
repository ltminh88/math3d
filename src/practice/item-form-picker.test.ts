// Form picker tests (Math plan Phase 1): eligibility by tier, and the
// one-draw contract — the picker consumes exactly one rng draw per call,
// even when only one form is eligible.
import { describe, expect, it } from 'vitest';
import type { Rng } from '../learning/seeded-rng';
import { type FormOption, pickForm } from './item-form-picker';

type Form = 'calc' | 'column';

const TABLE: readonly FormOption<Form>[] = [
  { form: 'calc', minTier: 1 },
  { form: 'column', minTier: 2 },
];

const countingRng = (value: number): { rng: Rng; calls: () => number } => {
  let n = 0;
  return {
    rng: () => {
      n++;
      return value;
    },
    calls: () => n,
  };
};

describe('pickForm', () => {
  it('tier 1 draws only the T1 form, whatever the roll', () => {
    for (const roll of [0, 0.5, 0.999]) {
      expect(pickForm(countingRng(roll).rng, 1, TABLE)).toBe('calc');
    }
  });

  it('tier 2+ draws among the eligible forms, roll 0 first, roll ~1 last', () => {
    expect(pickForm(countingRng(0).rng, 2, TABLE)).toBe('calc');
    expect(pickForm(countingRng(0.999).rng, 2, TABLE)).toBe('column');
    expect(pickForm(countingRng(0).rng, 3, TABLE)).toBe('calc');
    expect(pickForm(countingRng(0.999).rng, 3, TABLE)).toBe('column');
  });

  it('consumes exactly one rng draw per call, even with one eligible form', () => {
    const one = countingRng(0.5);
    pickForm(one.rng, 1, TABLE);
    expect(one.calls()).toBe(1);
    const two = countingRng(0.5);
    pickForm(two.rng, 3, TABLE);
    expect(two.calls()).toBe(1);
  });

  it('throws when no form is eligible for the tier', () => {
    expect(() => pickForm(countingRng(0).rng, 1, [{ form: 'column', minTier: 2 }])).toThrow(
      /no form eligible/,
    );
  });

  it('works with a single-form table', () => {
    expect(pickForm(countingRng(0.999).rng, 1, [{ form: 'calc', minTier: 1 }])).toBe('calc');
  });
});
