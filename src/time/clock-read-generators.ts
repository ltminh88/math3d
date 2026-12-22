// KNTT T2 B66 (xem đồng hồ) and B47 (số La Mã): clock reading MCQ on an analog face,
// sáng/chiều ↔ 24h (Roman faces: clock-roman-generators.ts). The clock scene is plain
// data; the phase-17 renderer draws the face.
// (Phase 6: tách từ clock-generators.ts — elapsed + ordering ở clock-elapsed-generators.ts.)
import type { Rng } from '../learning/seeded-rng';
import { pick } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { type Candidate, ref } from '../reasoning/reasoning-distractors';
import { activityReadItem } from './day-activity-clock-generators';
import {
  clockScene,
  digitalChoiceStep,
  fiveMinMisread,
  kemChoiceStep,
  NEAR_BY_TIER,
  swapped,
  timeSceneItem,
} from './time-distractors';
import { partAfterNoon } from './time-ranges';
import type { TimeGenerator, TimeItem } from './time-scene-types';

const HOURS_1_12 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
const FIVE_MIN = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55] as const;
const QUARTERS = [0, 15, 30, 45] as const;
/** "Kém" minutes on the 5-minute grid (T2): the phrase names the hour coming. */
const KEM_FIVE_MIN = [35, 40, 45, 50, 55] as const;

/** Reading forms (Toán P6): plain digital read from T1, "kém" phrase read from T2. */
const READ_FORMS: readonly FormOption<'read' | 'kem'>[] = [
  { form: 'read', minTier: 1 },
  { form: 'kem', minTier: 2 },
];

export const clockReadHourHalf: TimeGenerator = (rng, tier) => {
  const h = pick(rng, HOURS_1_12);
  const m = pick(rng, [0, 30] as const);
  const candidates: Candidate<readonly [number, number]>[] = [];
  if (tier >= 2) candidates.push(...swapped(h, m));
  if (tier === 3 && m === 30)
    candidates.push({
      value: [h === 12 ? 1 : h + 1, 30] as const,
      misconception: 'next-hour' as const,
    });
  const step = digitalChoiceStep(rng, ref('askClock'), h, m, candidates, false, NEAR_BY_TIER[tier]);
  return timeSceneItem('clock-read-hour-half', tier, ref('clockStory'), [step], clockScene(h, m));
};

/** A "kém" reading item: the scene shows (h, m), the child picks the right phrase. */
const kemReadItem = (
  skillId: 'clock-read-5min' | 'clock-read-minute',
  rng: Rng,
  tier: SkillTier,
  h: number,
  m: number,
): TimeItem =>
  timeSceneItem(skillId, tier, ref('clockStory'), [kemChoiceStep(rng, h, m)], clockScene(h, m));

export const clockRead5min: TimeGenerator = (rng, tier) => {
  const form = pickForm(rng, tier, READ_FORMS);
  const h = pick(rng, HOURS_1_12);
  const m = form === 'kem' ? pick(rng, KEM_FIVE_MIN) : pick(rng, tier === 1 ? QUARTERS : FIVE_MIN);
  if (form === 'kem') return kemReadItem('clock-read-5min', rng, tier, h, m);
  const candidates: Candidate<readonly [number, number]>[] = [];
  if (tier >= 2) candidates.push(...fiveMinMisread(h, m), ...swapped(h, m));
  const step = digitalChoiceStep(rng, ref('askClock'), h, m, candidates, false, NEAR_BY_TIER[tier]);
  return timeSceneItem('clock-read-5min', tier, ref('clockStory'), [step], clockScene(h, m));
};

/** clock-read-minute adds the daily-activity read (M5) to the two reading forms. */
const MINUTE_FORMS: readonly FormOption<'read' | 'activity' | 'kem'>[] = [
  { form: 'read', minTier: 1 },
  { form: 'activity', minTier: 1 },
  { form: 'kem', minTier: 2 },
];

export const clockReadMinute: TimeGenerator = (rng, tier) => {
  const form = pickForm(rng, tier, MINUTE_FORMS);
  if (form === 'activity') return activityReadItem(rng, tier);
  const h = pick(rng, HOURS_1_12);
  const m =
    form === 'kem'
      ? 35 + Math.floor(rng() * 25)
      : tier === 1
        ? pick(rng, FIVE_MIN)
        : Math.floor(rng() * 60);
  if (form === 'kem') return kemReadItem('clock-read-minute', rng, tier, h, m);
  const candidates: Candidate<readonly [number, number]>[] = [];
  if (tier >= 2) candidates.push(...fiveMinMisread(h, m), ...swapped(h, m));
  const step = digitalChoiceStep(rng, ref('askClock'), h, m, candidates, false, NEAR_BY_TIER[tier]);
  return timeSceneItem('clock-read-minute', tier, ref('clockStory'), [step], clockScene(h, m));
};

const PERIOD_STORIES = {
  morning: 'sangChieuStoryMorning',
  afternoon: 'sangChieuStoryAfternoon',
  evening: 'sangChieuStoryEvening',
} as const;

export const clockSangChieu24h: TimeGenerator = (rng, tier) => {
  // 12 is excluded: 12 sáng would be 00:xx and 12 chiều 12:xx, a different lesson.
  const h = pick(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const);
  const m = tier === 1 ? 0 : tier === 2 ? pick(rng, FIVE_MIN) : Math.floor(rng() * 60);
  // One time in three is before noon; after noon the hour itself says which part of the day.
  const morning = pick(rng, [true, false, false] as const);
  const period = morning ? 'morning' : partAfterNoon(h);
  const h24 = morning ? h : h + 12;
  const candidates: Candidate<readonly [number, number]>[] = [
    { value: [h, m] as const, misconception: 'am-pm-12h' as const },
  ];
  if (tier >= 2) candidates.push(...fiveMinMisread(h24, m));
  const step = digitalChoiceStep(
    rng,
    ref('askClock24'),
    h24,
    m,
    candidates,
    true,
    NEAR_BY_TIER[tier],
  );
  return timeSceneItem(
    'clock-sang-chieu-24h',
    tier,
    ref(PERIOD_STORIES[period]),
    [step],
    clockScene(h, m),
  );
};
