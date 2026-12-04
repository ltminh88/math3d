// R37 + Toán P6: set the clock hands to a given time. No scene: the step widget
// draws the clock the child sets. T1 asks quarter hours, T2 any 5-minute mark, T3 any
// minute; the snap follows the tier (5 / 5 / 1). T2+ may ask a "kém" phrase instead
// ("8 giờ kém 15 phút" → 7:45): the step still carries the target time, only the
// prompt names the phrase. Whole hours ask "mấy giờ", not "0 phút".
// (Split out of clock-read-generators.ts in P6 step 2 so that file stays < 200 lines.)
import type { Rng } from '../learning/seeded-rng';
import { pick } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { ref } from '../reasoning/reasoning-distractors';
import { snapMinutesForTier } from './clock-setter';
import { timeItem } from './time-distractors';
import { kemFromShown } from './time-format-strings';
import type { TimeGenerator } from './time-scene-types';

const HOURS_1_12 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
const FIVE_MIN = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55] as const;
const QUARTERS = [0, 15, 30, 45] as const;
/** "Kém" minutes on the 5-minute grid (T2): the phrase names the hour coming. */
const KEM_FIVE_MIN = [35, 40, 45, 50, 55] as const;

/** Set-clock forms (Toán P6): plain time from T1, "kém" phrase from T2. */
const SET_FORMS: readonly FormOption<'set' | 'kem-set'>[] = [
  { form: 'set', minTier: 1 },
  { form: 'kem-set', minTier: 2 },
];

/** The minute to set: a "kém" minute (m >= 35) for the phrase form, else the tier's grid. */
const pickSetMinute = (rng: Rng, tier: SkillTier, snapMinutes: 5 | 1, kem: boolean): number => {
  if (kem) return snapMinutes === 1 ? 35 + Math.floor(rng() * 25) : pick(rng, KEM_FIVE_MIN);
  if (snapMinutes === 1) return Math.floor(rng() * 60);
  return pick(rng, tier === 1 ? QUARTERS : FIVE_MIN);
};

export const clockSetClock: TimeGenerator = (rng, tier) => {
  const form = pickForm(rng, tier, SET_FORMS);
  const h = pick(rng, HOURS_1_12);
  const snapMinutes = snapMinutesForTier(tier);
  const m = pickSetMinute(rng, tier, snapMinutes, form === 'kem-set');
  const prompt =
    form === 'kem-set'
      ? ref('askSetClockKem', kemFromShown(h, m))
      : m === 0
        ? ref('askSetClockHour', { h })
        : ref('askSetClock', { h, mm: String(m).padStart(2, '0') });
  return timeItem('time-set-clock', tier, ref('setClockStory'), [
    { kind: 'set-clock', prompt, h, m, snapMinutes },
  ]);
};
