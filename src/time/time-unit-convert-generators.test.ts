// time-unit-convert (Toán P6, M8): giờ↔phút, ngày↔giờ, tuần↔ngày, năm↔tháng; whole
// numbers, two units per item, every number ≤ 200. Answers are recomputed here from the
// story params with the factors written out by hand.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { itemFingerprint } from '../practice/item-fingerprint';
import { TIME_SCENE_FREE_SKILLS, TIME_SKILLS, timeItemForSkill } from './time-item-for-skill';
import type { TimeItem } from './time-scene-types';
import { allNumbers, stepValue } from './time-test-oracles';
import { sweepItem } from './time-test-sweep';

const ID = 'time-unit-convert';
const TIERS = [1, 2, 3] as SkillTier[];
const FACTOR: Record<string, number> = { hm: 60, dh: 24, wd: 7, ym: 12 };
/** Most of the big unit an item may name: 3 giờ, 4 ngày, 8 tuần, 5 năm. */
const MAX_BIG: Record<string, number> = { hm: 3, dh: 4, wd: 8, ym: 5 };

const draw = (seed: number, tier: SkillTier) => timeItemForSkill(ID, mulberry32(seed), tier);

function formOf(item: TimeItem): { form: string; pair: string } {
  const match = /^conv(ToSmall|Compound|ToBig)_(hm|dh|wd|ym)$/.exec(item.story.key);
  if (!match) throw new Error(`unexpected story key ${item.story.key}`);
  return { form: match[1] as string, pair: match[2] as string };
}

function checkConvert(item: TimeItem, tier: SkillTier): void {
  const { form, pair } = formOf(item);
  const f = FACTOR[pair] as number;
  const p = (k: string) => Number(item.story.params?.[k]);
  const step = item.steps[0];
  expect(step?.prompt.key).toBe('askConvFill');
  if (step?.kind !== 'choice') throw new Error('needs a choice step');
  const value = stepValue(step);
  const traps = new Map(step.options.map((o) => [o.misconception, Number(o.label.params?.n)]));
  if (form === 'ToSmall') {
    expect(p('a')).toBeGreaterThanOrEqual(1);
    expect(p('a')).toBeLessThanOrEqual(MAX_BIG[pair] as number);
    expect(value).toBe(p('a') * f);
  } else if (form === 'Compound') {
    expect(tier).toBeGreaterThanOrEqual(2);
    expect(p('a')).toBeGreaterThanOrEqual(1);
    expect(p('b')).toBeGreaterThanOrEqual(1);
    expect(p('b')).toBeLessThan(f);
    expect(value).toBe(p('a') * f + p('b'));
    expect(traps.get('one-step-only'), 'forgot the small part').toBe(p('a') * f);
  } else {
    expect(tier).toBeGreaterThanOrEqual(2);
    expect(p('x') % f).toBe(0);
    expect(value).toBe(p('x') / f);
    expect(value).toBeGreaterThanOrEqual(2);
    expect(value).toBeLessThanOrEqual(MAX_BIG[pair] as number);
  }
  for (const n of allNumbers(item)) expect(n).toBeLessThanOrEqual(200);
}

describe('time-unit-convert', () => {
  it('is wired as a scene-free time skill', () => {
    expect(TIME_SKILLS).toContain(ID);
    expect(TIME_SCENE_FREE_SKILLS).toContain(ID);
  });

  it('exact answers, whole numbers <= 200, unique options, deterministic', () => {
    for (const tier of TIERS)
      for (let seed = 0; seed < 1000; seed++) {
        const item = draw(seed, tier);
        sweepItem(item, ID, tier, seed, 200);
        checkConvert(item, tier);
        if (seed < 20) expect(draw(seed, tier)).toEqual(item);
      }
  });

  it('T1 only converts to the small unit; T2+ adds compound and to-big; all four pairs show', () => {
    for (const tier of TIERS) {
      const forms = new Set<string>();
      const pairs = new Set<string>();
      for (let seed = 0; seed < 500; seed++) {
        const { form, pair } = formOf(draw(seed, tier));
        forms.add(form);
        pairs.add(pair);
      }
      const want = tier === 1 ? ['ToSmall'] : ['Compound', 'ToBig', 'ToSmall'];
      expect([...forms].sort(), `t${tier}`).toEqual(want);
      expect([...pairs].sort(), `t${tier}`).toEqual(['dh', 'hm', 'wd', 'ym']);
    }
  });

  it('fingerprints differ across forms and every form has variety', () => {
    for (const tier of [2, 3] as SkillTier[]) {
      const byForm = new Map<string, Set<number>>();
      for (let seed = 0; seed < 1000; seed++) {
        const item = draw(seed, tier);
        const { form } = formOf(item);
        if (!byForm.has(form)) byForm.set(form, new Set());
        byForm.get(form)?.add(itemFingerprint(item));
      }
      const sets = [...byForm.values()];
      for (const [i, a] of sets.entries())
        for (const b of sets.slice(i + 1)) for (const fp of a) expect(b.has(fp)).toBe(false);
      for (const [form, set] of byForm) expect(set.size, `t${tier} ${form}`).toBeGreaterThan(8);
    }
  });
});
