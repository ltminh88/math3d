import { describe, expect, it } from 'vitest';
import { StepMissBudget } from './step-miss-budget';

describe('StepMissBudget', () => {
  it('gives every step three tries; a clean round is correct, first try, no hint', () => {
    const budget = new StepMissBudget();
    expect([budget.miss(), budget.miss()]).toEqual([false, false]);
    budget.nextStep();
    expect(budget.hint.wrongAttempts).toBe(0);
    expect([budget.miss(), budget.miss(), budget.miss()]).toEqual([false, false, true]);
    expect(budget.result()).toEqual({ correct: false, firstTry: false, usedHint: true, misses: 5 });
    budget.reset();
    expect(budget.result()).toEqual({ correct: true, firstTry: true, usedHint: false, misses: 0 });
  });

  it('remembers misses and hints of earlier steps for the round', () => {
    const budget = new StepMissBudget();
    budget.takeHint(3);
    budget.miss();
    budget.nextStep();
    expect(budget.hint.rung).toBe(0);
    expect(budget.result()).toEqual({ correct: true, firstTry: false, usedHint: true, misses: 1 });
  });

  it('keeps the taught rung across steps when asked (also after a shown step), capped', () => {
    const budget = new StepMissBudget(true);
    expect([budget.takeHint(3), budget.takeHint(3)]).toEqual([1, 2]);
    budget.miss();
    budget.miss();
    budget.miss();
    expect(budget.hint.rung).toBe(5);
    budget.nextStep();
    expect(budget.hint.rung).toBe(2);
    expect([budget.takeHint(3), budget.takeHint(3)]).toEqual([3, 3]);
  });

  it('a demo-assisted finish is correct but not first try, and counts as a hint', () => {
    const budget = new StepMissBudget();
    budget.noteAssisted();
    expect(budget.result()).toEqual({
      correct: true,
      firstTry: false,
      usedHint: true,
      misses: 0,
    });
    budget.nextStep();
    expect(budget.result()).toEqual({
      correct: true,
      firstTry: false,
      usedHint: true,
      misses: 0,
    });
    budget.reset();
    expect(budget.result()).toEqual({
      correct: true,
      firstTry: true,
      usedHint: false,
      misses: 0,
    });
  });

  it('a step can show its answer on the second miss; without a limit it waits for the third', () => {
    const early = new StepMissBudget();
    expect(early.miss(2)).toBe(false);
    expect(early.miss(2)).toBe(true);
    expect(early.result()).toEqual({
      correct: false,
      firstTry: false,
      usedHint: true,
      misses: 2,
    });
    const plain = new StepMissBudget();
    expect(plain.miss()).toBe(false);
    expect(plain.miss()).toBe(false);
    expect(plain.miss()).toBe(true);
  });
});
