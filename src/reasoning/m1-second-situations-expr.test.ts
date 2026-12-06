// M1 (R311): second situations for the expression and logic forms
// (expr-order, expr-brackets, choose-all-correct).
// The choose-sign forms live in m1-second-situations-signs.test.ts (split, R319).
import { describe, expect, it } from 'vitest';
import { GROUP_NOUNS } from './div-rem-contexts';
import { items, rendersFully, storyKeys, TIERS, withStories, withStory } from './m1-test-helpers';
import { evalExpr, statementTruth } from './reasoning-test-oracles';
import type { ReasoningStep } from './reasoning-types';

describe('M1 second situations: expressions', () => {
  it('expr-order: a check form at tier 1 (verdict on a claimed value)', () => {
    const keys = storyKeys('expr-order', 1);
    expect(keys.has('exprValue')).toBe(true);
    expect(keys.has('exprCheck')).toBe(true);
    for (const item of withStory('expr-order', 1, 'exprCheck').slice(0, 30)) {
      const step = item.steps[0] as ReasoningStep;
      if (step.kind !== 'verdict') throw new Error('exprCheck needs a verdict step');
      const text = String(item.story.params?.text);
      const claimed = Number(item.story.params?.claimed);
      const value = evalExpr(text);
      expect(step.statement.key).toBe('stmtEq');
      expect(step.statement.params?.text).toBe(text);
      expect(Number(step.statement.params?.value)).toBe(claimed);
      expect(step.answer).toBe(claimed === value);
      expect(step.fix !== undefined).toBe(claimed !== value);
      if (step.fix) expect(step.fix.answer).toBe(value);
      expect(claimed).toBeGreaterThanOrEqual(0);
      expect(claimed).toBeLessThanOrEqual(100);
      rendersFully(item);
    }
  });

  it('expr-order: the check form is right about half the time (R319 B5)', () => {
    for (const tier of TIERS) {
      const checks = items('expr-order', tier, 600).filter((i) => i.story.key === 'exprCheck');
      expect(checks.length).toBeGreaterThan(100);
      const right = checks.filter((i) => {
        const step = i.steps[0] as ReasoningStep;
        if (step.kind !== 'verdict') throw new Error('exprCheck needs a verdict step');
        return step.answer;
      }).length;
      const share = right / checks.length;
      expect(share, `t${tier} true-share`).toBeGreaterThanOrEqual(0.35);
      expect(share, `t${tier} true-share`).toBeLessThanOrEqual(0.65);
    }
  });

  it('expr-brackets: a story-pick form at tier 1, one key per bracket shape', () => {
    const keys = storyKeys('expr-brackets', 1);
    expect(keys.has('exprValue')).toBe(true);
    for (const key of [
      'exprBracketsStoryMul',
      'exprBracketsStoryDiv',
      'exprBracketsStorySub',
    ] as const)
      expect(keys.has(key)).toBe(true);
    // The (a+b)×c−d shape only exists at tier 3.
    expect(storyKeys('expr-brackets', 3).has('exprBracketsStoryMulSub')).toBe(true);
    const found = [
      ...withStories('expr-brackets', 1, [
        'exprBracketsStoryMul',
        'exprBracketsStoryDiv',
        'exprBracketsStorySub',
      ]),
      ...withStory('expr-brackets', 3, 'exprBracketsStoryMulSub'),
    ];
    expect(found.length).toBeGreaterThan(0);
    for (const item of found.slice(0, 40)) {
      const text = String(item.story.params?.text);
      expect(text).toContain('(');
      const first = item.steps[0] as ReasoningStep;
      if (first.kind !== 'choice') throw new Error('brackets story needs a pick step');
      expect(first.prompt.key).toBe('pickExpr');
      expect(first.options.find((o) => o.correct)?.label.params?.text).toBe(text);
      const last = item.steps[item.steps.length - 1] as ReasoningStep;
      if (last.kind !== 'number') throw new Error('brackets story needs a value step');
      expect(last.answer).toBe(evalExpr(text));
      // Independent of evalExpr (R319): the value from the story numbers.
      const a = Number(item.story.params?.a);
      const b = Number(item.story.params?.b);
      const c = Number(item.story.params?.c);
      const d = Number(item.story.params?.d);
      const independent =
        item.story.key === 'exprBracketsStoryMul'
          ? (a + b) * c
          : item.story.key === 'exprBracketsStoryDiv'
            ? (a + b) / c
            : item.story.key === 'exprBracketsStorySub'
              ? a - (b + c)
              : (a + b) * c - d;
      expect(last.answer).toBe(independent);
      // No wrong option may evaluate to the correct value: a child who works
      // out a trap's value must not be marked wrong for the right number.
      for (const o of first.options.filter((x) => !x.correct))
        expect(evalExpr(String(o.label.params?.text))).not.toBe(last.answer);
      rendersFully(item);
    }
  });

  it('choose-all-correct: worded statements at every tier', () => {
    const worded = ['stmtRemWords', 'stmtTimesWords', 'stmtMoreWords', 'stmtEqWords'] as const;
    for (const tier of TIERS) {
      const keys = storyKeys('choose-all-correct', tier);
      expect(keys.has('chooseAll')).toBe(true);
      expect(keys.has('chooseAllWords')).toBe(true);
      for (const item of withStory('choose-all-correct', tier, 'chooseAllWords').slice(0, 30)) {
        const step = item.steps[0] as ReasoningStep;
        if (step.kind !== 'multi') throw new Error('choose-all needs a multi step');
        expect(step.options).toHaveLength(4);
        for (const o of step.options) {
          expect(worded).toContain(o.label.key);
          expect(statementTruth(o.label)).toBe(o.correct);
          // R319 B6: a worded statement never puts a live animal in a box/basket.
          const itemNoun = o.label.params?.item as string | undefined;
          if (itemNoun !== undefined) expect(GROUP_NOUNS).toContain(itemNoun);
        }
        rendersFully(item);
      }
    }
  });

  // tf-explain is NOT in M1's scope (R312/R313: already meets the M0 threshold),
  // so there is no worded-form test for it here.
});
