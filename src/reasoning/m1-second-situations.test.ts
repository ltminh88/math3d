// M1 (R311): second situations for div-rem-floor and the three pattern forms.
// The expression forms live in m1-second-situations-expr.test.ts (split, R319).
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import type { SkillTier } from '../learning/skill-tiers';
import { rendersFully, storyKeys, TIERS, termsOf, withStory } from './m1-test-helpers';
import { renderPrompt } from './reasoning-strings';
import type { ReasoningStep } from './reasoning-types';

describe('M1 second situations', () => {
  it('div-rem-floor: three contexts at every tier', () => {
    for (const tier of TIERS) {
      const keys = storyKeys('div-rem-floor', tier);
      expect(keys.has('divRemFloor')).toBe(true);
      expect(keys.has('divRemFloorGroups')).toBe(true);
      expect(keys.has('divRemFloorRope')).toBe(true);
    }
    // Groups: same numbers, box-free prompts.
    for (const tier of [1, 3] as SkillTier[]) {
      const found = withStory('div-rem-floor', tier, 'divRemFloorGroups');
      expect(found.length).toBeGreaterThan(0);
      for (const item of found.slice(0, 20)) {
        const [q, r] = item.steps.map((s) => (s.kind === 'number' ? s.answer : -1)) as [
          number,
          number,
        ];
        const total = Number(item.story.params?.total);
        const per = Number(item.story.params?.per);
        expect(item.steps[0]?.prompt.key).toBe('askGroups');
        expect(q).toBe(Math.floor(total / per));
        expect(r).toBe(total - q * per);
        expect(r).toBeGreaterThan(0);
        expect(r).toBeLessThan(per);
      }
    }
    // Rope: lengths in cm, same q/r maths.
    for (const tier of [1, 3] as SkillTier[]) {
      const found = withStory('div-rem-floor', tier, 'divRemFloorRope');
      expect(found.length).toBeGreaterThan(0);
      for (const item of found.slice(0, 20)) {
        expect(item.steps[0]?.prompt.key).toBe('askPieces');
        const total = Number(item.story.params?.total);
        const per = Number(item.story.params?.per);
        expect(total).toBeLessThanOrEqual(100);
        // R319: a rope shorter than 20 cm is not a rope a child would cut.
        expect(total).toBeGreaterThanOrEqual(20);
        expect(per).toBeGreaterThanOrEqual(2);
        expect(per).toBeLessThanOrEqual(9);
      }
    }
    // Tier 2 choice: the correct option carries exactly {q, r}.
    for (const item of withStory('div-rem-floor', 2, 'divRemFloorGroups').slice(0, 10)) {
      const step = item.steps[0] as ReasoningStep;
      if (step.kind !== 'choice') throw new Error('div-rem-floor t2 needs a choice step');
      const correct = step.options.find((o) => o.correct);
      expect(correct?.label.key).toBe('qrGroups');
      expect(correct?.label.params).toEqual({
        q: Math.floor(Number(item.story.params?.total) / Number(item.story.params?.per)),
        r: Number(item.story.params?.total) % Number(item.story.params?.per),
      });
    }
    for (const item of withStory('div-rem-floor', 2, 'divRemFloorRope').slice(0, 10)) {
      const step = item.steps[0] as ReasoningStep;
      if (step.kind !== 'choice') throw new Error('div-rem-floor t2 needs a choice step');
      const correct = step.options.find((o) => o.correct);
      expect(correct?.label.key).toBe('qrRope');
      expect(correct?.label.params).toEqual({
        q: Math.floor(Number(item.story.params?.total) / Number(item.story.params?.per)),
        r: Number(item.story.params?.total) % Number(item.story.params?.per),
      });
    }
  });

  it('pattern-add: a story form at every tier, first term at least 1', () => {
    for (const tier of TIERS) {
      const keys = storyKeys('pattern-add', tier);
      expect(keys.has('patternNext')).toBe(true);
      expect(keys.has('patternAddStory')).toBe(true);
      for (const item of withStory('pattern-add', tier, 'patternAddStory').slice(0, 30)) {
        const terms = termsOf(item);
        const d = (terms[1] as number) - (terms[0] as number);
        expect(d).toBeGreaterThan(0);
        expect(terms[0]).toBeGreaterThanOrEqual(1);
        expect(Number(item.story.params?.d)).toBe(d);
        // R319 B3: a row stays at most 30 chairs (small step, small start).
        expect(terms[terms.length - 1]).toBeLessThanOrEqual(30);
        expect(Number(item.story.params?.d)).toBeLessThanOrEqual(5);
        rendersFully(item);
      }
    }
  });

  it('pattern-sub: a story form at every tier, last term at least 0', () => {
    for (const tier of TIERS) {
      const keys = storyKeys('pattern-sub', tier);
      expect(keys.has('patternNext')).toBe(true);
      expect(keys.has('patternSubStory')).toBe(true);
      for (const item of withStory('pattern-sub', tier, 'patternSubStory').slice(0, 30)) {
        const terms = termsOf(item);
        const d = (terms[0] as number) - (terms[1] as number);
        expect(d).toBeGreaterThan(0);
        expect(terms[terms.length - 1]).toBeGreaterThanOrEqual(0);
        expect(Number(item.story.params?.start)).toBe(terms[0]);
        // R319 B4: a box stays at most 30 sweets (small step, small start).
        expect(terms[0]).toBeLessThanOrEqual(30);
        expect(Number(item.story.params?.d)).toBeLessThanOrEqual(5);
        rendersFully(item);
      }
    }
  });

  it('pattern-skip-count: up and down story forms at every tier', () => {
    for (const tier of TIERS) {
      const keys = storyKeys('pattern-skip-count', tier);
      expect(keys.has('patternNext')).toBe(true);
      expect(keys.has('patternSkipStoryUp')).toBe(true);
      expect(keys.has('patternSkipStoryDown')).toBe(true);
      for (const item of withStory('pattern-skip-count', tier, 'patternSkipStoryUp').slice(0, 30)) {
        const terms = termsOf(item);
        const d = Number(item.story.params?.d);
        expect(terms.every((t) => t % d === 0)).toBe(true);
        expect(terms[1]).toBeGreaterThan(terms[0] as number);
        rendersFully(item);
      }
      for (const item of withStory('pattern-skip-count', tier, 'patternSkipStoryDown').slice(
        0,
        30,
      )) {
        const terms = termsOf(item);
        const d = Number(item.story.params?.d);
        expect(terms.every((t) => t % d === 0)).toBe(true);
        expect(terms[1]).toBeLessThan(terms[0] as number);
        expect(Number(item.story.params?.start)).toBe(terms[0]);
        // R322 N5: the first term is the starting count, not "what is left"
        // — the lead-in says so, as the pattern-sub story already does.
        setLanguage('vi');
        const text = renderPrompt(item.story);
        expect(text).toContain('lúc đầu và sau mỗi ngày');
        expect(text).not.toContain('còn lại');
        rendersFully(item);
      }
    }
  });
});
