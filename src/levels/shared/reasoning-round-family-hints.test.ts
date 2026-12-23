import { describe, expect, it } from 'vitest';
import { defineStrings } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { SKILL_CATALOG } from '../../learning/skill-catalog';
import type { SkillTier } from '../../learning/skill-tiers';
import { itemForSkill } from '../../practice/item-for-skill';
import type { PracticeItem } from '../../practice/practice-scene';
import { reasoningItemForSkill } from '../../reasoning/reasoning-item-for-skill';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import { valleyStrings, valleyText } from '../valley/valley-strings';
import { workshopHintStrings } from '../workshop/workshop-hint-strings';
import { type WorkshopHintItem, workshopHint } from '../workshop/workshop-hints';
import { reasoningHint } from './reasoning-round-hints';
import { trr } from './reasoning-round-strings';

const TABLE: Readonly<Record<string, readonly [string, string]>> = {
  'wp-times-then-add': ['lookWp', 'planTimesAdd'],
  'wp-times-compare': ['lookTimesCompare', 'planTimesCompare'],
  'pattern-skip-count': ['lookPattern', 'planPattern'],
  'div-rem-floor': ['lookDiv', 'planFloor'],
  'div-rem-ceil': ['lookDiv', 'planFullCars'],
  'unknown-mul-div': ['lookUnknown', 'planUnknown'],
  'expr-brackets': ['lookExpr', 'planExpr'],
  'expr-order': ['lookExpr', 'planExpr'],
  'tf-explain': ['lookClaim', 'planClaim'],
};
/** Arithmetic skills whose item is a written chain of operations: the expression ladder fits. */
const EXPRESSION_CHAINS = new Set(['add-sub-1000-chain', 'mul-chain-operators']);
const TIERS: readonly SkillTier[] = [1, 2, 3];
const SEEDS = 12;

const tryItem = (id: string, seed: number, tier: SkillTier): PracticeItem | null => {
  try {
    return itemForSkill(id, mulberry32(seed), tier);
  } catch {
    return null;
  }
};
const hs = workshopHintStrings(defineStrings);
const vs = valleyStrings(defineStrings);
const item = (id: string, seed = 3, tier: SkillTier = 1) =>
  itemForSkill(id, mulberry32(seed), tier);

describe('reasoningHint outside the skill table', () => {
  it('never gives the expression ladder to a skill that computes no expression', () => {
    const lookExpr = trr('lookExpr');
    const planExpr = trr('planExpr');
    const wrong: string[] = [];
    let checked = 0;
    for (const { id } of SKILL_CATALOG) {
      if (id.startsWith('expr-') || id in TABLE || EXPRESSION_CHAINS.has(id)) continue;
      for (const tier of TIERS)
        for (let seed = 0; seed < SEEDS; seed++) {
          const it = tryItem(id, seed, tier);
          if (!it) continue;
          checked++;
          for (const index of playableSteps(it).keys())
            for (const rung of [1, 2, 3]) {
              const text = reasoningHint(it, rung, index);
              if (text.includes(lookExpr) || text.includes(planExpr))
                wrong.push(`${id} t${tier} s${seed} step ${index} rung ${rung}: ${text}`);
            }
        }
    }
    expect(checked).toBeGreaterThan(1000);
    expect(wrong.slice(0, 5)).toEqual([]);
  });

  it('geometry gets the valley definition, or its own rule for the dialog-only skills', () => {
    expect(reasoningHint(item('geo-radius-diameter'), 2, 0)).toBe(valleyText(vs, 'defCircle'));
    expect(reasoningHint(item('geo-right-angle'), 2, 0)).toBe(valleyText(vs, 'defRightAngle'));
    expect(reasoningHint(item('geo-midpoint-length'), 2, 0)).toBe(valleyText(vs, 'defBetween'));
    expect(reasoningHint(item('geo-solid-parts'), 2, 0)).toBe(valleyText(vs, 'defParts'));
    expect(reasoningHint(item('geo-polyline-length'), 2, 0)).toBe(trr('lookPolyline'));
    expect(reasoningHint(item('geo-collinear'), 2, 0)).toBe(trr('lookCollinear'));
    expect(reasoningHint(item('geo-circle-parts'), 3, 0)).toBe(trr('planGeo'));
  });

  it('measurement gets the workshop rule at rung 2 and its partial step at rung 3', () => {
    const rect = item('meas-perimeter-rect');
    expect(reasoningHint(rect, 2, 0)).toBe(hs('h2Perim'));
    for (const index of playableSteps(rect).keys()) {
      const ref = workshopHint(rect as WorkshopHintItem, 3, index);
      expect(ref.key.startsWith('h3')).toBe(true);
      expect(reasoningHint(rect, 3, index)).toBe(hs(ref.key as never, ref.params));
    }
    for (const { id, family } of SKILL_CATALOG) {
      if (family !== 'measurement') continue;
      const it = item(id) as WorkshopHintItem;
      for (const index of playableSteps(it).keys())
        for (const rung of [2, 3]) {
          const ref = workshopHint(it, rung, index);
          expect(reasoningHint(it, rung, index)).toBe(hs(ref.key as never, ref.params));
        }
    }
    expect(reasoningHint(item('meas-len-convert'), 2, 0)).toBe(hs('h2Ladder'));
  });

  it('time gets a clock or calendar hint', () => {
    expect(reasoningHint(item('clock-read-5min'), 2, 0)).toBe(trr('lookClock'));
    expect(reasoningHint(item('clock-read-5min'), 3, 0)).toBe(trr('planClock'));
    expect(reasoningHint(item('clock-elapsed-minutes'), 2, 0)).toBe(trr('lookElapsed'));
    expect(reasoningHint(item('calendar-weekday'), 2, 0)).toBe(trr('lookCalendar'));
    expect(reasoningHint(item('time-unit-convert'), 2, 0)).toBe(trr('lookTimeUnit'));
  });

  it('mọi nhóm có gợi ý riêng', () => {
    for (const id of ['num-compare-1000', 'mul-2d-1d', 'fraction-read', 'money-wp', 'table-read'])
      expect([2, 3].map((r) => reasoningHint(item(id), r, 0))).not.toEqual([
        trr('lookAny'),
        trr('planAny'),
      ]);
    expect(reasoningHint(item('mul-chain-operators'), 2, 0)).toBe(trr('lookExpr'));
    expect(reasoningHint(item('expr-from-story'), 2, 0)).toBe(trr('lookExpr'));
  });

  it('keeps the nine table entries', () => {
    for (const [id, [look, plan]] of Object.entries(TABLE)) {
      const it = reasoningItemForSkill(id, mulberry32(5), 1);
      const step = id.startsWith('expr-') ? 1 : 0;
      expect(reasoningHint(it, 1, 0)).toBe(trr('encourage'));
      expect(reasoningHint(it, 2, step)).toBe(trr(look as never));
      expect(reasoningHint(it, 3, step).startsWith(trr(plan as never))).toBe(true);
    }
  });
});
