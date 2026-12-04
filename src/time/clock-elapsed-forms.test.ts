// End-after / start-before forms of clock-elapsed-minutes (Toán P6): exact answers
// across the hour and across midday, realistic activities and durations, the two
// classic traps offered, and fingerprints distinct from the legacy duration form.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { itemFingerprint } from '../practice/item-fingerprint';
import { checkElapsedForm, ELAPSED_REALISM, elapsedFormOf } from './clock-elapsed-form-oracle';
import { timeItemForSkill } from './time-item-for-skill';

const TIERS = [1, 2, 3] as SkillTier[];
const draw = (seed: number, tier: SkillTier) =>
  timeItemForSkill('clock-elapsed-minutes', mulberry32(seed), tier);

describe('clock-elapsed-minutes: end-after / start-before', () => {
  it('every end/start item passes the oracle at every tier', () => {
    for (const tier of TIERS)
      for (let seed = 0; seed < 1500; seed++) {
        const item = draw(seed, tier);
        if (elapsedFormOf(item)) checkElapsedForm(item, tier);
      }
  });

  it('each tier draws the duration, end-after and start-before forms', () => {
    for (const tier of TIERS) {
      const forms = new Set<string>();
      for (let seed = 0; seed < 300; seed++)
        forms.add(elapsedFormOf(draw(seed, tier))?.form ?? 'dur');
      expect([...forms].sort(), `t${tier}`).toEqual(['dur', 'end', 'start']);
    }
  });

  it('T2+ crosses the hour, midday (11 → 12) and the 12 → 1 face wrap, both ways', () => {
    const seen = new Set<string>();
    for (const tier of [2, 3] as SkillTier[])
      for (let seed = 0; seed < 3000; seed++) {
        const item = draw(seed, tier);
        const kind = elapsedFormOf(item);
        if (!kind) continue;
        const { s, e } = checkElapsedForm(item, tier);
        const hs = Math.floor(s / 60);
        const he = Math.floor(e / 60);
        if (hs === 11 && he === 12) seen.add(`${kind.form}:midday`);
        if (hs === 12 && he === 13) seen.add(`${kind.form}:wrap`);
        if (he > hs) seen.add(`${kind.form}:hour`);
      }
    for (const form of ['end', 'start'])
      for (const edge of ['midday', 'wrap', 'hour'])
        expect(seen.has(`${form}:${edge}`), `${form} ${edge}`).toBe(true);
  });

  it('every activity shows up, and each one only with its own realistic durations', () => {
    const acts = new Set<string>();
    for (const tier of TIERS)
      for (let seed = 0; seed < 2000; seed++) {
        const kind = elapsedFormOf(draw(seed, tier));
        if (kind) acts.add(kind.act);
      }
    expect([...acts].sort()).toEqual(Object.keys(ELAPSED_REALISM).sort());
  });

  it('fingerprints: end/start items never collide with duration items, and vary', () => {
    for (const tier of TIERS) {
      const byForm: Record<string, Set<number>> = {
        dur: new Set(),
        end: new Set(),
        start: new Set(),
      };
      for (let seed = 0; seed < 1000; seed++) {
        const item = draw(seed, tier);
        byForm[elapsedFormOf(item)?.form ?? 'dur']?.add(itemFingerprint(item));
      }
      const { dur, end, start } = byForm as Record<'dur' | 'end' | 'start', Set<number>>;
      for (const fp of [...end, ...start]) expect(dur.has(fp), `t${tier} collision`).toBe(false);
      for (const fp of end) expect(start.has(fp), `t${tier} end/start collision`).toBe(false);
      expect(end.size, `t${tier} end variety`).toBeGreaterThan(20);
      expect(start.size, `t${tier} start variety`).toBeGreaterThan(20);
    }
  });
});
