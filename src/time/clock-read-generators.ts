// KNTT T2 B66 (xem đồng hồ) and B47 (số La Mã): clock reading MCQ on an analog face,
// sáng/chiều ↔ 24h. The clock scene is plain data; the phase-17 renderer draws the face.
// (Phase 6: tách từ clock-generators.ts — elapsed + ordering ở clock-elapsed-generators.ts.)
import { pick, shuffle } from '../learning/seeded-rng';
import { type Candidate, ref } from '../reasoning/reasoning-distractors';
import type { PromptRef } from '../reasoning/reasoning-types';
import { snapMinutesForTier } from './clock-setter';
import {
  clockScene,
  digitalChoiceStep,
  hourLabel,
  labelChoiceStep,
  NEAR_BY_TIER,
  romanLabel,
  timeItem,
  timeSceneItem,
} from './time-distractors';
import { romanFor } from './time-ranges';
import type { TimeGenerator } from './time-scene-types';

const HOURS_1_12 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
const FIVE_MIN = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55] as const;

/** The swapped-hands trap: the minute hand read as the hour, the hour hand as minutes. */
const swapped = (h: number, m: number): Candidate<readonly [number, number]>[] =>
  m % 5 === 0 && m > 0 && h <= 11
    ? [{ value: [m / 5, h * 5] as const, misconception: 'swapped-hands' as const }]
    : [];

/** The 5-minute misread: the minute hand on 3 read as 3 minutes, not 15. */
const fiveMinMisread = (h: number, m: number): Candidate<readonly [number, number]>[] =>
  m % 5 === 0 && m > 0
    ? [{ value: [h, m / 5] as const, misconception: 'five-min-misread' as const }]
    : [];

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

export const clockRead5min: TimeGenerator = (rng, tier) => {
  const h = pick(rng, HOURS_1_12);
  const m = tier === 1 ? pick(rng, [0, 15, 30, 45] as const) : pick(rng, FIVE_MIN);
  const candidates: Candidate<readonly [number, number]>[] = [];
  if (tier >= 2) candidates.push(...fiveMinMisread(h, m), ...swapped(h, m));
  const step = digitalChoiceStep(rng, ref('askClock'), h, m, candidates, false, NEAR_BY_TIER[tier]);
  return timeSceneItem('clock-read-5min', tier, ref('clockStory'), [step], clockScene(h, m));
};

export const clockReadMinute: TimeGenerator = (rng, tier) => {
  const h = pick(rng, HOURS_1_12);
  const m = tier === 1 ? pick(rng, FIVE_MIN) : Math.floor(rng() * 60);
  const candidates: Candidate<readonly [number, number]>[] = [];
  if (tier >= 2) candidates.push(...fiveMinMisread(h, m), ...swapped(h, m));
  const step = digitalChoiceStep(rng, ref('askClock'), h, m, candidates, false, NEAR_BY_TIER[tier]);
  return timeSceneItem('clock-read-minute', tier, ref('clockStory'), [step], clockScene(h, m));
};

/** R37: set the clock hands to a given time. T1 asks quarter hours, T2 any 5-minute
 * mark, T3 any minute; the snap follows the tier (5 / 5 / 1). No scene: the step
 * widget draws the clock the child sets. Whole hours ask "mấy giờ", not "0 phút". */
export const clockSetClock: TimeGenerator = (rng, tier) => {
  const h = pick(rng, HOURS_1_12);
  const snapMinutes = snapMinutesForTier(tier);
  const m =
    snapMinutes === 1
      ? Math.floor(rng() * 60)
      : pick(rng, tier === 1 ? ([0, 15, 30, 45] as const) : FIVE_MIN);
  const prompt =
    m === 0
      ? ref('askSetClockHour', { h })
      : ref('askSetClock', { h, mm: String(m).padStart(2, '0') });
  return timeItem('time-set-clock', tier, ref('setClockStory'), [
    { kind: 'set-clock', prompt, h, m, snapMinutes },
  ]);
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
  const period = pick(rng, ['morning', 'afternoon', 'evening'] as const);
  const h24 = period === 'morning' ? h : h + 12;
  const candidates: Candidate<readonly [number, number]>[] = [
    { value: [h, m] as const, misconception: 'am-pm-12h' as const },
  ];
  if (tier >= 2) candidates.push(...fiveMinMisread(h24, m));
  const step = digitalChoiceStep(
    rng,
    ref('askClock'),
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

/** Adjacent Roman misreads (Brian 2026-11-21): IV reads as VI, IX as XI, and back. */
const ROMAN_ADJACENT: Record<number, number> = { 4: 6, 6: 4, 9: 11, 11: 9 };

export const romanClockHour: TimeGenerator = (rng, tier) => {
  const h =
    tier === 3 ? pick(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const) : pick(rng, HOURS_1_12);
  const sceneData = clockScene(h, 0, { roman: true });
  if (tier === 3) {
    const candidates: Candidate<readonly [number, number]>[] = [
      { value: [h, 0] as const, misconception: 'am-pm-12h' as const },
    ];
    // Even-hour distractors only (Brian 2026-11-21): minute-level near misses like 17:59
    // do not fit an even-hour question.
    const adjacent = ROMAN_ADJACENT[h];
    if (adjacent !== undefined)
      candidates.push({
        value: [adjacent + 12, 0] as const,
        misconception: 'roman-subtractive' as const,
      });
    for (const d of [1, -1, 2, -2]) {
      const hh = h + 12 + d;
      if (hh >= 13 && hh <= 23)
        candidates.push({ value: [hh, 0] as const, misconception: 'near-miss' as const });
    }
    const step = digitalChoiceStep(rng, ref('askClock'), h + 12, 0, candidates, true, []);
    return timeSceneItem('roman-clock-hour', tier, ref('roman24Story'), [step], sceneData);
  }
  if (tier === 2) {
    const candidates: Candidate<string>[] = [];
    const wrongHours = shuffle(
      rng,
      HOURS_1_12.filter((x) => x !== h),
    ).slice(0, 3);
    for (const w of wrongHours)
      candidates.push({ value: romanFor(w), misconception: 'near-miss' as const });
    if (h === 4 || h === 9) {
      // IV read as VI, IX read as XI: adding instead of subtracting.
      candidates[0] = {
        value: romanFor(h === 4 ? 6 : 11),
        misconception: 'roman-subtractive' as const,
      };
    }
    const step = labelChoiceStep(
      rng,
      ref('askClock'),
      romanLabel(romanFor(h)),
      candidates.map((c) => ({ value: romanLabel(c.value), misconception: c.misconception })),
    );
    return timeSceneItem('roman-clock-hour', tier, ref('clockStory'), [step], sceneData);
  }
  const candidates: Candidate<PromptRef>[] = [];
  const wrongHours = shuffle(
    rng,
    HOURS_1_12.filter((x) => x !== h),
  ).slice(0, 3);
  for (const w of wrongHours)
    candidates.push({ value: hourLabel(w), misconception: 'near-miss' as const });
  if (h === 4 || h === 9) {
    candidates[0] = {
      value: hourLabel(h === 4 ? 6 : 11),
      misconception: 'roman-subtractive' as const,
    };
  }
  const step = labelChoiceStep(rng, ref('askClock'), hourLabel(h), candidates);
  return timeSceneItem('roman-clock-hour', tier, ref('clockStory'), [step], sceneData);
};
