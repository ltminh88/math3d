// M5 second situations of the clock skills, tied to a grade-3 child's day:
// clock-read-minute reads the time one activity starts off the face, and
// times-order-digital orders the times of three activities of one day. Every activity
// keeps the real times a child does it (24 h minutes, inclusive window).
import type { Rng } from '../learning/seeded-rng';
import { pick, shuffle } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { ref } from '../reasoning/reasoning-distractors';
import type { PromptRef, ReasoningStep } from '../reasoning/reasoning-types';
import {
  clockScene,
  digitalChoiceStep,
  fiveMinMisread,
  labelChoiceStep,
  NEAR_BY_TIER,
  seqLabel,
  swapped,
  timeItem,
  timeSceneItem,
} from './time-distractors';
import { clock12, digitalText } from './time-ranges';
import type { TimeItem } from './time-scene-types';

interface Window {
  readonly id: string;
  readonly from: number;
  readonly to: number;
}

const at = (h: number, m = 0): number => h * 60 + m;

/** The start of one activity, read off the clock face (story key `readAct{id}`). */
const READ_ACTIVITIES: readonly Window[] = [
  { id: 'Wake', from: at(5, 45), to: at(6, 30) },
  { id: 'Breakfast', from: at(6), to: at(6, 45) },
  { id: 'School', from: at(6, 30), to: at(7, 15) },
  { id: 'Break', from: at(9), to: at(9, 30) },
  { id: 'Lunch', from: at(11), to: at(11, 45) },
  { id: 'Home', from: at(16, 15), to: at(17, 15) },
  { id: 'Dinner', from: at(18), to: at(19, 30) },
  { id: 'Homework', from: at(19), to: at(20, 30) },
  { id: 'Bed', from: at(20, 30), to: at(21, 30) },
];

/** One school day in order: windows never overlap, so the times sort like the day. */
const DAY_ACTIVITIES: readonly Window[] = [
  { id: 'wake', from: at(5, 40), to: at(6, 10) },
  { id: 'breakfast', from: at(6, 15), to: at(6, 40) },
  { id: 'class', from: at(7), to: at(7, 30) },
  { id: 'break', from: at(9), to: at(9, 30) },
  { id: 'lunch', from: at(10, 50), to: at(11, 30) },
  { id: 'nap', from: at(11, 45), to: at(12, 30) },
  { id: 'afternoon', from: at(13, 45), to: at(14, 15) },
  { id: 'home', from: at(16), to: at(16, 40) },
  { id: 'football', from: at(16, 50), to: at(17, 20) },
  { id: 'bath', from: at(17, 30), to: at(18, 15) },
  { id: 'dinner', from: at(18, 30), to: at(19, 15) },
  { id: 'homework', from: at(19, 20), to: at(20, 15) },
  { id: 'bed', from: at(20, 45), to: at(21, 30) },
];

/** Every time of a window on a `step`-minute grid. */
function timesIn(w: Window, step: number): number[] {
  const out: number[] = [];
  for (let t = w.from; t <= w.to; t++) if (t % step === 0) out.push(t);
  return out;
}

/** clock-read-minute: the clock shows when one activity of the day starts. */
export function activityReadItem(rng: Rng, tier: SkillTier): TimeItem {
  const act = pick(rng, READ_ACTIVITIES);
  const t = pick(rng, timesIn(act, tier === 1 ? 5 : 1));
  const { h, m } = clock12(t);
  const traps = tier >= 2 ? [...fiveMinMisread(h, m), ...swapped(h, m)] : [];
  const step = digitalChoiceStep(
    rng,
    ref('askActivityClock'),
    h,
    m,
    traps,
    false,
    NEAR_BY_TIER[tier],
  );
  return timeSceneItem(
    'clock-read-minute',
    tier,
    ref(`readAct${act.id}`),
    [step],
    clockScene(h, m),
  );
}

const PERMS = [
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
] as const;

type HM = { readonly h: number; readonly m: number };
const text = (t: HM | undefined): string => digitalText(t?.h ?? 0, t?.m ?? 0);

/** A choice among orders of three times: the sorted one, then 3 wrong orders. */
export function orderSeqStep(rng: Rng, ask: PromptRef, sorted: readonly HM[]): ReasoningStep {
  const perms = shuffle(
    rng,
    PERMS.map(([a, b, c]) => [sorted[a], sorted[b], sorted[c]]),
  ).slice(0, 3);
  return labelChoiceStep(
    rng,
    ask,
    seqLabel(text(sorted[0]), text(sorted[1]), text(sorted[2])),
    perms.map((seq) => ({
      value: seqLabel(text(seq[0]), text(seq[1]), text(seq[2])),
      misconception: 'wrong-order' as const,
    })),
  );
}

/** Three activities of the day: T1 whole hours, T2 any three, T3 three in a row. */
function pickActivities(rng: Rng, tier: SkillTier): Window[] {
  if (tier === 3) {
    const first = Math.floor(rng() * (DAY_ACTIVITIES.length - 2));
    return DAY_ACTIVITIES.slice(first, first + 3);
  }
  const pool =
    tier === 1 ? DAY_ACTIVITIES.filter((w) => timesIn(w, 60).length > 0) : DAY_ACTIVITIES;
  const chosen = new Set(shuffle(rng, pool).slice(0, 3));
  return DAY_ACTIVITIES.filter((w) => chosen.has(w));
}

/** times-order-digital: the child puts the times of three things of one day in order. */
export function dayOrderItem(rng: Rng, tier: SkillTier): TimeItem {
  const sorted = pickActivities(rng, tier).map((w) => {
    const t = pick(rng, timesIn(w, tier === 1 ? 60 : 5));
    return { id: w.id, h: Math.floor(t / 60), m: t % 60 };
  });
  const [x, y, z] = shuffle(rng, sorted);
  const story = ref('orderDayStory', {
    x: `i:${x?.id}`,
    a: text(x),
    y: `i:${y?.id}`,
    b: text(y),
    z: `i:${z?.id}`,
    c: text(z),
  });
  return timeItem('times-order-digital', tier, story, [
    orderSeqStep(rng, ref('askOrderDay'), sorted),
  ]);
}
