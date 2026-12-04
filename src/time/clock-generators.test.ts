// Clock generators: exact answers from the scene's raw data, unique options, numbers
// <= 100, deterministic. Oracles are keyed by skill (the story key alone cannot tell
// clock-read-hour-half from clock-read-minute, or roman T1 from T3).
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { itemFingerprint } from '../practice/item-fingerprint';
import { checkElapsedForm, elapsedFormOf } from './clock-elapsed-form-oracle';
import { TIME_SKILLS, timeItemForSkill } from './time-item-for-skill';
import type { TimeItem } from './time-scene-types';
import { clockOf, correctSequence, faceMinutes, lastValue, stepValue } from './time-test-oracles';
import { sweepItem } from './time-test-sweep';

/** The "kém" checks shared by the two reading skills: minute >= 35, the right phrase
 * names the hour coming, and the classic wrong-hour trap is always among the options. */
const kemReadingChecks = (i: TimeItem): void => {
  const s = clockOf(i);
  const step = i.steps[0];
  expect(s.m).toBeGreaterThanOrEqual(35);
  expect(stepValue(step)).toBe(faceMinutes(s.h, s.m));
  if (step?.kind !== 'choice') throw new Error('kem item needs a choice step');
  const correct = step.options.find((o) => o.correct);
  expect(correct?.label.key).toBe('kem');
  expect(correct?.label.params?.h).toBe((s.h % 12) + 1);
  expect(correct?.label.params?.k).toBe(60 - s.m);
  const wrongHour = step.options.find((o) => o.misconception === 'kem-wrong-hour');
  expect(wrongHour, 'the passed-hour trap is always offered').toBeDefined();
  expect(wrongHour?.label.params?.h).toBe(s.h);
  expect(wrongHour?.label.params?.k).toBe(60 - s.m);
  for (const o of step.options) expect(Number(o.label.params?.k), 'kém k < 30').toBeLessThan(30);
};

/** True when the item is a "kém" form (reading or set-clock). */
const isKemItem = (i: TimeItem): boolean => {
  const key = i.steps[0]?.prompt.key;
  return key === 'askClockKem' || key === 'askSetClockKem';
};

/** Independent answers per skill, from the story params and the scene's raw data. */
const ORACLE: Record<string, (i: TimeItem, tier: SkillTier) => void> = {
  'clock-read-hour-half': (i, tier) => {
    const s = clockOf(i);
    expect([0, 30]).toContain(s.m);
    expect(stepValue(i.steps[0])).toBe(faceMinutes(s.h, s.m));
    void tier;
  },
  'clock-read-5min': (i) => {
    const s = clockOf(i);
    expect(s.m % 5).toBe(0);
    expect(stepValue(i.steps[0])).toBe(faceMinutes(s.h, s.m));
    if (isKemItem(i)) kemReadingChecks(i);
  },
  'clock-read-minute': (i, tier) => {
    const s = clockOf(i);
    if (tier === 1) expect(s.m % 5).toBe(0);
    expect(stepValue(i.steps[0])).toBe(faceMinutes(s.h, s.m));
    if (isKemItem(i)) kemReadingChecks(i);
  },
  'clock-sang-chieu-24h': (i) => {
    const s = clockOf(i);
    const morning = i.story.key === 'sangChieuStoryMorning';
    const expected = (morning ? s.h : s.h + 12) * 60 + s.m;
    expect(stepValue(i.steps[0])).toBe(expected);
  },
  'clock-elapsed-minutes': (i, tier) => {
    if (elapsedFormOf(i)) return void checkElapsedForm(i, tier);
    const s = clockOf(i);
    const start = faceMinutes(s.h, s.m);
    const endRaw = faceMinutes(s.endH ?? 1, s.endM ?? 0);
    const end = endRaw <= start ? endRaw + 720 : endRaw;
    expect((end - start) % 5).toBe(0);
    expect(lastValue(i)).toBe(end - start);
  },
  'times-order-digital': (i) => {
    expect(i.scene).toBeUndefined();
    const raw = (k: string) => String(i.story.params?.[k]);
    const storyMin = [raw('a'), raw('b'), raw('c')].map((t) => {
      const [h, m] = t.split(':');
      return Number(h) * 60 + Number(m);
    });
    const seq = correctSequence(i);
    expect([...seq].sort((x, y) => x - y)).toEqual(seq);
    expect([...storyMin].sort((x, y) => x - y)).toEqual(seq);
  },
  'roman-clock-hour': (i, tier) => {
    const s = clockOf(i);
    expect(s.roman).toBe(true);
    expect(s.m).toBe(0);
    if (tier === 3) {
      expect(i.story.key).toBe('roman24Story');
      expect(stepValue(i.steps[0])).toBe((s.h + 12) * 60);
      // Brian 2026-11-21: every option is an even hour — no 17:59/18:01 minute misses.
      const step = i.steps[0];
      if (step?.kind === 'choice')
        for (const o of step.options) expect(Number(o.label.params?.mm)).toBe(0);
    } else {
      expect(stepValue(i.steps[0])).toBe(s.h);
    }
  },
  // R37: the set-clock step carries the target time itself (no scene — the step
  // widget draws the clock); the prompt names the target, the snap follows the tier.
  'time-set-clock': (i, tier) => {
    expect(i.scene).toBeUndefined();
    const step = i.steps[0];
    expect(step?.kind).toBe('set-clock');
    if (step?.kind !== 'set-clock') return;
    expect(step.h).toBeGreaterThanOrEqual(1);
    expect(step.h).toBeLessThanOrEqual(12);
    expect(step.m).toBeGreaterThanOrEqual(0);
    expect(step.m).toBeLessThanOrEqual(59);
    expect(step.snapMinutes).toBe(tier === 3 ? 1 : 5);
    if (step.snapMinutes === 5) expect(step.m % 5).toBe(0);
    if (tier === 1) expect([0, 15, 30, 45]).toContain(step.m);
    if (step.prompt.key === 'askSetClockKem') {
      expect(tier).toBeGreaterThanOrEqual(2);
      expect(step.m).toBeGreaterThanOrEqual(35);
      expect(step.prompt.params?.h).toBe((step.h % 12) + 1);
      expect(step.prompt.params?.k).toBe(60 - step.m);
      return;
    }
    expect(step.prompt.params?.h).toBe(step.h);
    if (step.m === 0) {
      expect(step.prompt.key).toBe('askSetClockHour');
    } else {
      expect(step.prompt.key).toBe('askSetClock');
      expect(step.prompt.params?.mm).toBe(String(step.m).padStart(2, '0'));
    }
  },
};

const CLOCK_SKILLS = [
  'clock-read-hour-half',
  'clock-read-5min',
  'clock-read-minute',
  'clock-sang-chieu-24h',
  'clock-elapsed-minutes',
  'times-order-digital',
  'roman-clock-hour',
  'time-set-clock',
] as const;

describe('time generators (clock skills)', () => {
  it('all clock skills are wired', () => {
    for (const id of CLOCK_SKILLS) expect(TIME_SKILLS).toContain(id);
  });

  for (const skillId of CLOCK_SKILLS)
    it(`${skillId}: exact answers, unique options, numbers <= 100, deterministic`, () => {
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 0; seed < 1000; seed++) {
          const item = timeItemForSkill(skillId, mulberry32(seed), tier);
          sweepItem(item, skillId, tier, seed);
          const oracle = ORACLE[skillId];
          expect(oracle, `oracle for ${skillId}`).toBeDefined();
          oracle?.(item, tier);
          if (seed < 20) expect(timeItemForSkill(skillId, mulberry32(seed), tier)).toEqual(item);
        }
    });

  it('kem forms appear at T2+ and never at T1; kem fingerprints never collide with plain reads', () => {
    for (const skillId of ['clock-read-5min', 'clock-read-minute', 'time-set-clock'] as const) {
      const kem = new Set<number>();
      const plain = new Set<number>();
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 0; seed < 1000; seed++) {
          const item = timeItemForSkill(skillId, mulberry32(seed), tier);
          const fp = itemFingerprint(item);
          if (isKemItem(item)) {
            expect(tier, `${skillId} kem at T1`).toBeGreaterThanOrEqual(2);
            kem.add(fp);
          } else plain.add(fp);
        }
      expect(kem.size, `${skillId} draws kem items`).toBeGreaterThan(0);
      for (const fp of kem) expect(plain.has(fp), `${skillId} kem/plain collision`).toBe(false);
    }
  });

  it('12-hour digital options stay on the face (no "0:35" near miss after 12:30)', () => {
    for (const skillId of ['clock-read-hour-half', 'clock-read-5min', 'clock-read-minute'])
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 0; seed < 1000; seed++) {
          const step = timeItemForSkill(skillId, mulberry32(seed), tier).steps[0];
          if (step?.kind !== 'choice') continue;
          for (const o of step.options)
            if (o.label.key === 'digital') expect(Number(o.label.params?.h)).toBeGreaterThan(0);
        }
  });
});
