// Roman-numeral clock reading (KNTT T2 B47): T1 picks the hour word, T2 the numeral,
// T3 the afternoon 24-hour time. (Split out of clock-read-generators.ts in M5 so that
// file stays < 200 lines.)
import { pick, shuffle } from '../learning/seeded-rng';
import { type Candidate, ref } from '../reasoning/reasoning-distractors';
import type { PromptRef } from '../reasoning/reasoning-types';
import {
  clockScene,
  digitalChoiceStep,
  hourLabel,
  labelChoiceStep,
  romanLabel,
  timeSceneItem,
} from './time-distractors';
import { partAfterNoon, romanFor } from './time-ranges';
import type { TimeGenerator } from './time-scene-types';

const HOURS_1_12 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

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
    const step = digitalChoiceStep(rng, ref('askClock24'), h + 12, 0, candidates, true, []);
    const story = ref('roman24Story', { part: `i:${partAfterNoon(h)}24` });
    return timeSceneItem('roman-clock-hour', tier, story, [step], sceneData);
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
      ref('askClockRoman'),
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
