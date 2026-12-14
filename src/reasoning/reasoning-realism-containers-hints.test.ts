// Realism for the reasoning word problems (containers and hints): every pick-expression choice
// has exactly one right answer; the first question of a chairs/packing frame uses
// the frame's verb; a basket statement holds fruit only, at most 40; a box holds
// no more than its cap, a gift box at most 20. Every expectation is written by
// hand. 2000 seeds × 3 tiers.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import { evalExpr } from './expression-eval';
import { inLanguage, SEEDS, sweep, TIERS, whereOf } from './realism-sweep-test-helpers';
import { reasoningItemForSkill } from './reasoning-item-for-skill';
import { renderPrompt } from './reasoning-strings';
import type { ReasoningItem } from './reasoning-types';

/** Skills whose tier-3 step asks which expression solves the story. */
const PICK_EXPR_SKILLS = [
  'wp-times-then-add',
  'wp-divide-then-add',
  'wp-times-then-sub',
  'wp-divide-then-sub',
  'wp-more-less-then-total',
  'wp-unit-then-times',
  'expr-from-story',
] as const;

const FRUIT = ['i:apple', 'i:orange', 'i:banana', 'i:mango'];
/** What one box holds at most, written by hand: 20 cakes, 29 of a big fruit. */
const BOX_CAP: Readonly<Record<string, number>> = {
  'i:cake': 20,
  'i:apple': 29,
  'i:orange': 29,
  'i:mango': 29,
  'i:banana': 29,
};
/** A gift box holds at most 20 things (a small box, like a desk). */
const GIFT_BOX_MAX = 20;
/** Crate stories, where the box cap does not apply (the things go in a crate). */
const CRATE_KEYS = ['wpUnitThenTimesShopCrates', 'wpUnitThenTimesStoreCrates'];

const viStory = (item: ReasoningItem): string => inLanguage('vi', () => renderPrompt(item.story));

describe('pick-expression choices have exactly one right answer', () => {
  for (const skill of PICK_EXPR_SKILLS)
    it(`${skill}: no wrong option evaluates to the right value`, () => {
      let choices = 0;
      for (const item of sweep(skill))
        for (const step of item.steps) {
          if (step.kind !== 'choice' || step.prompt.key !== 'pickExpr') continue;
          choices++;
          const right = step.options.find((o) => o.correct);
          expect(right, whereOf(item)).toBeDefined();
          const rightValue = evalExpr(String(right?.label.params?.text ?? ''));
          expect(Number.isNaN(rightValue), whereOf(item)).toBe(false);
          for (const o of step.options) {
            if (o.correct) continue;
            const value = evalExpr(String(o.label.params?.text ?? ''));
            expect(value, whereOf(item)).not.toBe(rightValue);
          }
        }
      expect(choices, `${skill} tier-3 pickExpr steps`).toBeGreaterThan(1000);
    });
});

describe('the first question of a chairs/packing frame uses the frame’s verb', () => {
  const CHAIRS = ['wpTimesThenAddChairs', 'wpTimesThenSubChairs'];
  const PACK = ['wpDivideThenAddPack', 'wpDivideThenSubPack'];
  it('chairs ask "kê được", packing asks "xếp được"', () => {
    let chairs = 0;
    let pack = 0;
    for (const skill of [
      'wp-times-then-add',
      'wp-divide-then-add',
      'wp-times-then-sub',
      'wp-divide-then-sub',
    ] as const)
      for (const item of sweep(skill)) {
        if (item.tier !== 1) continue;
        const first = item.steps[0];
        if (!first) continue;
        const story = viStory(item);
        if (CHAIRS.includes(item.story.key)) {
          chairs++;
          expect(first.prompt.key, whereOf(item)).toBe('askOtherChairs');
          expect(story, whereOf(item)).toMatch(/kê được/);
          expect(
            inLanguage('vi', () => renderPrompt(first.prompt)),
            whereOf(item),
          ).toMatch(/kê được/);
        }
        if (PACK.includes(item.story.key)) {
          pack++;
          expect(first.prompt.key, whereOf(item)).toBe('askOtherPacked');
          expect(story, whereOf(item)).toMatch(/xếp được/);
          expect(
            inLanguage('vi', () => renderPrompt(first.prompt)),
            whereOf(item),
          ).toMatch(/xếp được/);
        }
      }
    expect(chairs, 'tier-1 chairs frames').toBeGreaterThan(300);
    expect(pack, 'tier-1 packing frames').toBeGreaterThan(300);
  });
});

describe('basket statements hold fruit only, at most 40', () => {
  it('choose-all-correct worded compare statements name fruit in a basket of at most 40', () => {
    let worded = 0;
    let baskets = 0;
    for (const tier of TIERS)
      for (let seed = 0; seed < SEEDS; seed++) {
        const item = reasoningItemForSkill('choose-all-correct', mulberry32(seed), tier);
        if (item.story.key !== 'chooseAllWords') continue;
        worded++;
        for (const step of item.steps) {
          if (step.kind !== 'multi') continue;
          for (const o of step.options) {
            const key = o.label.key;
            if (key !== 'stmtTimesWords' && key !== 'stmtMoreWords') continue;
            baskets++;
            expect(FRUIT, whereOf(item)).toContain(String(o.label.params?.item));
            expect(Number(o.label.params?.big), whereOf(item)).toBeLessThanOrEqual(40);
          }
        }
      }
    expect(worded, 'worded choose-all-correct items').toBeGreaterThan(1000);
    expect(baskets, 'worded basket statements').toBeGreaterThan(1000);
  });
});

describe('boxes hold no more than their cap', () => {
  it('wp-unit-then-times: a box holds at most its hand-written cap, never a ball', () => {
    let boxes = 0;
    for (const item of sweep('wp-unit-then-times')) {
      if (CRATE_KEYS.includes(item.story.key)) continue;
      boxes++;
      const noun = String(item.story.params?.item);
      const unit = Number(item.story.params?.total) / Number(item.story.params?.boxes);
      expect(noun, whereOf(item)).not.toBe('i:ball');
      const cap = BOX_CAP[noun];
      if (cap !== undefined) expect(unit, whereOf(item)).toBeLessThanOrEqual(cap);
    }
    expect(boxes, 'wp-unit-then-times box stories').toBeGreaterThan(1000);
  });

  it('compare gift boxes hold at most 20 things', () => {
    let gifts = 0;
    for (const skill of ['wp-times-compare', 'wp-difference-compare'] as const)
      for (const item of sweep(skill)) {
        if (item.story.key !== 'wpCompareGiftBoxes') continue;
        gifts++;
        expect(Number(item.story.params?.big), whereOf(item)).toBeLessThanOrEqual(GIFT_BOX_MAX);
      }
    expect(gifts, 'gift-box compare stories').toBeGreaterThan(500);
  });

  it('compare crates hold fruit only, never a ball', () => {
    // A crate of 90 balls is not realistic: balls do not go in a box, and the
    // crate frame names fruit only, like the basket frame.
    let crates = 0;
    for (const skill of ['wp-times-compare', 'wp-difference-compare'] as const)
      for (const item of sweep(skill)) {
        if (item.story.key !== 'wpCompareCrates') continue;
        crates++;
        expect(FRUIT, whereOf(item)).toContain(String(item.story.params?.item));
      }
    expect(crates, 'crate compare stories').toBeGreaterThan(500);
  });

  it('choose-all-correct remainder statements pack no ball into a box', () => {
    let packed = 0;
    for (const tier of TIERS)
      for (let seed = 0; seed < SEEDS; seed++) {
        const item = reasoningItemForSkill('choose-all-correct', mulberry32(seed), tier);
        for (const step of item.steps) {
          if (step.kind !== 'multi') continue;
          for (const o of step.options) {
            if (o.label.key !== 'stmtRemWords') continue;
            packed++;
            const noun = String(o.label.params?.item);
            expect(noun, whereOf(item)).not.toBe('i:ball');
            const cap = BOX_CAP[noun];
            if (cap !== undefined)
              expect(Number(o.label.params?.per), whereOf(item)).toBeLessThanOrEqual(cap);
          }
        }
      }
    expect(packed, 'worded remainder statements').toBeGreaterThan(3000);
  });

  it('packing stories never put a ball in a box', () => {
    // A ball does not go in a box (its box cap is 0), so no story that packs
    // things into boxes may name one. 2000 seeds × 3 tiers per skill.
    const refsOf = (item: ReasoningItem) => {
      const refs = [item.story];
      for (const s of item.steps) {
        refs.push(s.prompt);
        if (s.kind === 'verdict') refs.push(s.statement);
        if ('options' in s) for (const o of s.options) refs.push(o.label);
      }
      return refs;
    };
    for (const skill of ['div-rem-floor', 'unknown-mul-div-wp', 'expr-choose-sign'] as const) {
      let packed = 0;
      for (const item of sweep(skill))
        for (const ref of refsOf(item)) {
          const text = inLanguage('vi', () => renderPrompt(ref));
          if (!text.includes('hộp')) continue;
          packed++;
          expect(ref.params?.item, `${whereOf(item)} ${ref.key}: ${text}`).not.toBe('i:ball');
        }
      expect(packed, `${skill} box-packing stories`).toBeGreaterThan(1000);
    }
  });
});
