// End-after / start-before forms of clock-elapsed-minutes (Toán P6): one clock shows
// when an everyday activity starts (or ends) and the child finds the other end. Each
// activity keeps real-world start times and durations (a cartoon 20–30 phút, a lesson
// 35–40 phút, a nap 30–60 phút at midday). T1 stays inside the hour (n ≤ 60), T2 crosses
// the hour (n ≤ 60), T3 crosses it with n ≤ 100.
import type { Rng } from '../learning/seeded-rng';
import { pick } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { Candidate } from '../reasoning/reasoning-distractors';
import { ref } from '../reasoning/reasoning-distractors';
import { clockScene, digitalChoiceStep, timeSceneItem } from './time-distractors';
import { clock12 } from './time-ranges';
import type { TimeItem } from './time-scene-types';

interface Activity {
  readonly id: string;
  /** Start window, minutes after midnight (24 h), on the 5-minute grid. */
  readonly from: number;
  readonly to: number;
  readonly durations: readonly number[];
  /** Latest end the story's period word allows ("Buổi chiều" ends by 18:00). */
  readonly endBy: number;
}

const at = (h: number, m = 0): number => h * 60 + m;

const ACTIVITIES: readonly Activity[] = [
  { id: 'Cartoon', from: at(18), to: at(19, 30), durations: [20, 25, 30], endBy: at(21) },
  { id: 'Lesson', from: at(7), to: at(10, 30), durations: [35, 40], endBy: at(11, 59) },
  { id: 'Homework', from: at(19), to: at(20), durations: [30, 40, 45, 50, 60], endBy: at(21) },
  { id: 'Football', from: at(16), to: at(17), durations: [45, 60, 75, 90], endBy: at(18) },
  { id: 'Nap', from: at(11, 30), to: at(12, 30), durations: [30, 40, 45, 60], endBy: at(13, 30) },
  {
    id: 'Cooking',
    from: at(16, 30),
    to: at(17, 30),
    durations: [30, 40, 45, 50, 60],
    endBy: at(18),
  },
  {
    id: 'CarTrip',
    from: at(7),
    to: at(8, 30),
    durations: [60, 70, 75, 80, 90, 100],
    endBy: at(11, 59),
  },
  { id: 'Lunch', from: at(11), to: at(11, 45), durations: [20, 25, 30], endBy: at(13, 30) },
];

/** No ±60: the hour slip is its own trap, and n = 60 would repeat the clock. */
const NEAR: readonly number[] = [5, -5, 10, -10, 15, -15];

/** True when a start s (24 h minutes) and duration n fit the tier's rule. */
function fitsTier(s: number, n: number, tier: SkillTier): boolean {
  const crosses = (s % 60) + n >= 60;
  if (tier === 1) return n <= 60 && !crosses;
  return crosses && n <= (tier === 2 ? 60 : 100);
}

/** Every (start, duration) pair of one activity that fits the tier. */
function pairsFor(act: Activity, tier: SkillTier): (readonly [number, number])[] {
  const out: (readonly [number, number])[] = [];
  for (let s = act.from; s <= act.to; s += 5)
    for (const n of act.durations) if (fitsTier(s, n, tier) && s + n <= act.endBy) out.push([s, n]);
  return out;
}

const faceOf = (t: number): readonly [number, number] => {
  const { h, m } = clock12(t);
  return [h, m];
};

/** One end-after ("ends at?") or start-before ("started at?") item. */
export function endStartItem(rng: Rng, tier: SkillTier, form: 'end' | 'start'): TimeItem {
  const usable = ACTIVITIES.map((a) => ({ a, pairs: pairsFor(a, tier) })).filter(
    (x) => x.pairs.length > 0,
  );
  const { a, pairs } = pick(rng, usable);
  const [s, n] = pick(rng, pairs);
  const e = s + n;
  const [shownH, shownM] = faceOf(form === 'end' ? s : e);
  const [ansH, ansM] = faceOf(form === 'end' ? e : s);
  const candidates: Candidate<readonly [number, number]>[] = [
    { value: faceOf(form === 'end' ? s - n : e + n), misconception: 'wrong-inverse' },
  ];
  if (tier > 1 && n !== 60)
    candidates.push({
      value: faceOf(form === 'end' ? e - 60 : s + 60),
      misconception: 'elapsed-hour',
    });
  const step = digitalChoiceStep(
    rng,
    ref(form === 'end' ? 'askEndTime' : 'askStartTime'),
    ansH,
    ansM,
    candidates,
    false,
    NEAR,
  );
  return timeSceneItem(
    'clock-elapsed-minutes',
    tier,
    ref(`${form}${a.id}`, { n }),
    [step],
    clockScene(shownH, shownM),
    [n],
  );
}
