// "Hôm nay là thứ ba. Ngày mai là thứ mấy?": the seven days of a week, Monday first as on the
// school's calendar. A day is its place in that row, 0 to 6. First the days next door, later two or
// more days away and the days still to wait.
import { pick, type Rng, shuffle } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import type { ReasoningStep } from '../../reasoning/reasoning-types';
import { wordsParam } from '../grade1-block-words';
import { type Grade1Generator, type Grade1StepHints, NO_PROMPT } from '../grade1-item';

const PLACES = [0, 1, 2, 3, 4, 5, 6] as const;
const LAST = 6;
const inWeek = (place: number): number => ((place % 7) + 7) % 7;

interface Asked {
  /** The sentence; it names `day`, and `to` where it speaks of two days. */
  readonly key: string;
  readonly day: number;
  readonly to?: number;
  /** From `day` to the day asked for, in days. */
  readonly away: number;
}

const NEXT_DOOR: Readonly<Record<string, number>> = {
  tomorrowIsWhat: 1,
  yesterdayWasWhat: -1,
  todayBeforeTomorrow: -1,
  todayAfterYesterday: 1,
  rightAfter: 1,
  rightBefore: -1,
};

const nextDoor: readonly Asked[] = Object.entries(NEXT_DOOR).flatMap(([key, away]) =>
  PLACES.map((day) => ({ key, day, away })),
);
/** Not over the end of the week: between Saturday and Monday some children see five days. */
const between: readonly Asked[] = PLACES.slice(0, 5).map((day) => ({
  key: 'between',
  day,
  to: day + 2,
  away: 1,
}));
const yesterdayOrTomorrow: readonly Asked[] = PLACES.flatMap((day) =>
  [1, -1].map((away) => ({ key: 'yesterdayOrTomorrow', day, to: inWeek(day + away), away })),
);
const twoAway: readonly Asked[] = PLACES.flatMap((day) => [
  { key: 'dayAfterTomorrow', day, away: 2 },
  { key: 'dayBeforeYesterday', day, away: -2 },
]);
const daysUntil: readonly Asked[] = PLACES.flatMap((day) =>
  PLACES.filter((to) => to > day).map((to) => ({ key: 'daysUntil', day, to, away: to - day })),
);
const inDays = (from: number, most: number): readonly Asked[] =>
  PLACES.flatMap((day) =>
    Array.from({ length: most - from + 1 }, (_, i) => ({ key: 'inDays', day, away: from + i })),
  );
const overTheWeekend = nextDoor.filter(({ day, away }) => inWeek(day + away) !== day + away);

const QUESTIONS: Readonly<Record<SkillTier, readonly Asked[]>> = {
  1: [...nextDoor, ...between, ...yesterdayOrTomorrow],
  2: [...twoAway, ...daysUntil, ...inDays(2, 3), ...overTheWeekend],
  3: [...twoAway, ...daysUntil, ...inDays(3, 6)],
};

/** The slips a child makes: the wrong way round, one day too few or too many, the day it was told. */
function otherDays({ key, day, away }: Asked): readonly number[] {
  if (key === 'between') return [day - 1, day + 3];
  if (key === 'inDays') {
    // Sometimes today itself, sometimes two days too few, stands beside the answer instead of
    // one of its neighbours: the answer is not always the middle of three days in a row.
    if ((day + away) % 3 === 1 && away !== 6) return [day, day + away + 1];
    if ((day + away) % 3 === 2) return [day + away - 2, day + away + 1];
    return [day + away - 1, day + away + 1];
  }
  return Math.abs(away) === 1 ? [day, day - away] : [day + away / 2, day - away];
}

function stepOf(rng: Rng, asked: Asked): ReasoningStep {
  if (asked.key === 'daysUntil') return { kind: 'number', prompt: NO_PROMPT, answer: asked.away };
  if (asked.key === 'yesterdayOrTomorrow') {
    const right = asked.away > 0 ? 'tomorrow' : 'yesterday';
    const options = ['yesterday', 'today', 'tomorrow'].map((id) => ({
      id,
      label: { key: id },
      correct: id === right,
    }));
    return { kind: 'choice', prompt: NO_PROMPT, options };
  }
  const right = asked.day + asked.away;
  const options = [right, ...otherDays(asked)].map((place) => ({
    id: String(inWeek(place)),
    label: { key: `pickDay${inWeek(place)}` },
    correct: place === right,
  }));
  return { kind: 'choice', prompt: NO_PROMPT, options: shuffle(rng, options) };
}

function planFor({ key, day, away }: Asked): string {
  if (key === 'daysUntil') return 'planCountSteps';
  if (key === 'between') return 'planInTheMiddle';
  if (key === 'inDays') return 'planStepEachDay';
  // Two days over the weekend wraps the row: the one-day sentence would land the child on the
  // wrong button, so the way on from the other end is said out loud.
  if (Math.abs(away) === 2 && (day + away > LAST || day + away < 0))
    return away > 0 ? 'planTwoRightOverWeekend' : 'planTwoLeftOverWeekend';
  if (day + away > LAST) return 'planNewWeek';
  if (day + away < 0) return 'planWeekBefore';
  if (key === 'yesterdayOrTomorrow') return 'planLeftOrRight';
  if (Math.abs(away) === 2) return away > 0 ? 'planTwoRight' : 'planTwoLeft';
  return away > 0 ? 'planOneRight' : 'planOneLeft';
}

export const daysOfTheWeek: Grade1Generator = (rng, tier) => {
  const asked = pick(rng, QUESTIONS[tier]);
  const { key, day, to } = asked;
  const days = {
    day: wordsParam(`day${day}`),
    ...(to === undefined ? {} : { to: wordsParam(`day${to}`) }),
  };
  const look = { key: to === undefined ? 'lookFindDay' : 'lookFindBoth', params: days };
  const hints: Grade1StepHints = [look, { key: planFor(asked) }];
  return {
    skillId: 'g1-days-of-the-week',
    tier,
    story: { key, params: key === 'inDays' ? { ...days, n: asked.away } : days },
    steps: [stepOf(rng, asked)],
    work: [],
    scene: { kind: 'g1-week-strip', named: to === undefined ? [day] : [day, to] },
    hints: [hints],
  };
};
