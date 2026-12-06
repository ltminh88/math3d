// M1 (R311): second situations for the expression and logic forms
// (expr-order, expr-brackets, choose-all-correct).
// The choose-sign forms live in m1-second-situations-signs.test.ts (split, R319).
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { BOX_NOUNS } from './div-rem-contexts';
import { items, rendersFully, storyKeys, TIERS, withStories, withStory } from './m1-test-helpers';
import { renderPrompt } from './reasoning-strings';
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

  it('expr-brackets: Sub/Div/MulSub stories name the child and keep the numbers small (R321 NB4, R322 B4, R323 R4-B2)', () => {
    // Sub: the stash is at most 40 sweets, each gift at most 30, and at least
    // one sweet is left; the story opens with the child's name, not "Bạn có".
    // MulSub: the gift is at most 40 marbles, at least one is left, and the
    // story names who owns the boxes. Div (R322 B4): each child has at most
    // 40 sweets and the share is at most 40. MulSub total (R323 R4-B2): the
    // child OWNS c*(a+b) marbles — at most 40 (the gift alone was already
    // capped, but the total reached 100).
    const subs = withStory('expr-brackets', 1, 'exprBracketsStorySub');
    const divs = withStory('expr-brackets', 1, 'exprBracketsStoryDiv');
    const mulSubs = withStory('expr-brackets', 3, 'exprBracketsStoryMulSub');
    expect(subs.length).toBeGreaterThan(0);
    expect(divs.length).toBeGreaterThan(0);
    expect(mulSubs.length).toBeGreaterThan(0);
    for (const item of subs.slice(0, 30)) {
      const a = Number(item.story.params?.a);
      const b = Number(item.story.params?.b);
      const c = Number(item.story.params?.c);
      expect(a).toBeLessThanOrEqual(40);
      expect(b).toBeLessThanOrEqual(30);
      expect(c).toBeLessThanOrEqual(30);
      expect(a - b - c).toBeGreaterThanOrEqual(1);
      const last = item.steps[item.steps.length - 1] as ReasoningStep;
      if (last.kind !== 'number') throw new Error('brackets story needs a value step');
      expect(last.answer).toBeGreaterThanOrEqual(1);
      setLanguage('vi');
      const text = renderPrompt(item.story);
      expect(text).toMatch(/^Bạn \S+ có \d+ cái kẹo/);
    }
    for (const item of divs.slice(0, 30)) {
      const a = Number(item.story.params?.a);
      const b = Number(item.story.params?.b);
      expect(a).toBeLessThanOrEqual(40);
      expect(b).toBeLessThanOrEqual(40);
      const last = item.steps[item.steps.length - 1] as ReasoningStep;
      if (last.kind !== 'number') throw new Error('brackets story needs a value step');
      expect(last.answer).toBeGreaterThanOrEqual(1);
      expect(last.answer).toBeLessThanOrEqual(40);
      setLanguage('vi');
      const text = renderPrompt(item.story);
      expect(text).toMatch(/Bạn An có \d+ cái kẹo, bạn Bình có \d+ cái kẹo/);
    }
    for (const item of mulSubs.slice(0, 30)) {
      const a = Number(item.story.params?.a);
      const b = Number(item.story.params?.b);
      const c = Number(item.story.params?.c);
      const d = Number(item.story.params?.d);
      expect(c * (a + b)).toBeLessThanOrEqual(40);
      expect(d).toBeLessThanOrEqual(40);
      const last = item.steps[item.steps.length - 1] as ReasoningStep;
      if (last.kind !== 'number') throw new Error('brackets story needs a value step');
      expect(last.answer).toBeGreaterThanOrEqual(1);
      setLanguage('vi');
      const text = renderPrompt(item.story);
      expect(text).toMatch(/Bạn \S+ có \d+ hộp/);
    }
  });

  it('expr-brackets: the owner is never Bình — the stories give sweets to Bình (R322 B2)', () => {
    // The Sub/MulSub stories give sweets to "Bình", so a child named Bình
    // would give sweets to themself (5.1% of Sub, 5.8% of MulSub stories).
    const subs = items('expr-brackets', 1, 2000).filter(
      (i) => i.story.key === 'exprBracketsStorySub',
    );
    const mulSubs = items('expr-brackets', 3, 2000).filter(
      (i) => i.story.key === 'exprBracketsStoryMulSub',
    );
    expect(subs.length).toBeGreaterThan(0);
    expect(mulSubs.length).toBeGreaterThan(0);
    for (const item of [...subs, ...mulSubs]) {
      expect(item.story.params?.who).not.toBe('Bình');
      setLanguage('vi');
      expect(renderPrompt(item.story)).not.toMatch(/Bạn Bình[^.]*cho Bình/);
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
          // R319 B6 + R321: a worded statement never puts a live animal in a
          // box/basket — and never a flower or a book either (BOX_NOUNS).
          const itemNoun = o.label.params?.item as string | undefined;
          if (itemNoun !== undefined) expect(BOX_NOUNS).toContain(itemNoun);
        }
        rendersFully(item);
      }
    }
  });

  // tf-explain is NOT in M1's scope (R312/R313: already meets the M0 threshold),
  // so there is no worded-form test for it here.
});
