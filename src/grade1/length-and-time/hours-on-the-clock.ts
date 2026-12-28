// "Đồng hồ chỉ mấy giờ?": a clock face, always on the full hour. First the hour itself, alone or as
// a moment of the child's day, or a clock whose short hand the child moves; later the hours before
// and after.
import { pick } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import type { PromptRef, ReasoningStep } from '../../reasoning/reasoning-types';
import { wordsParam } from '../grade1-block-words';
import { type Grade1Generator, NO_PROMPT } from '../grade1-item';
import { MOMENTS } from './moments-of-the-day';

const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);

interface Asked {
  readonly story: PromptRef;
  readonly hour: number;
  /** From the hour on the face to the one asked for; missing when the child sets the clock. */
  readonly later?: number;
}

const atEveryHour = (key: string, later: number): readonly Asked[] =>
  HOURS.map((hour) => ({ story: { key }, hour, later }));

const read = atEveryHour('readClock', 0);
const moments: readonly Asked[] = MOMENTS.flatMap(({ doing, hours }) =>
  hours.map((hour) => ({
    story: { key: 'momentOfDay', params: { doing: wordsParam(doing) } },
    hour,
    later: 0,
  })),
);
const oneAway = [...atEveryHour('inOneHour', 1), ...atEveryHour('oneHourAgo', -1)];
const twoAway = [...atEveryHour('inTwoHours', 2), ...atEveryHour('twoHoursAgo', -2)];

// Its hands start at twelve, so that hour would be right before the child has touched them.
const setTheClock: readonly Asked[] = HOURS.filter((hour) => hour !== 12).map((hour) => ({
  story: { key: 'setTheClock', params: { hour } },
  hour,
}));

const QUESTIONS: Readonly<Record<SkillTier, readonly Asked[]>> = {
  1: [...read, ...moments, ...setTheClock],
  2: [...read, ...setTheClock, ...oneAway, ...oneAway],
  3: [...setTheClock, ...oneAway, ...twoAway],
};

const PLANS: Readonly<Record<string, string>> = {
  '0': 'planShortHandPoints',
  '1': 'planShortHandOn',
  '-1': 'planShortHandBack',
  '2': 'planShortHandOnTwice',
  '-2': 'planShortHandBackTwice',
};

export const hoursOnTheClock: Grade1Generator = (rng, tier) => {
  const { story, hour, later } = pick(rng, QUESTIONS[tier]);
  const asked = { skillId: 'g1-hours-on-the-clock', tier, story, work: [] };
  if (later === undefined) {
    const set: ReasoningStep = {
      kind: 'set-clock',
      prompt: NO_PROMPT,
      h: hour,
      m: 0,
      snapMinutes: 60,
    };
    return {
      ...asked,
      steps: [set],
      hints: [[{ key: 'lookLongHand' }, { key: 'planTapTheHour' }]],
    };
  }
  return {
    ...asked,
    steps: [{ kind: 'number', prompt: NO_PROMPT, answer: ((hour - 1 + later + 12) % 12) + 1 }],
    scene: { kind: 'g1-clock', hour },
    hints: [[{ key: 'lookShortHand' }, { key: PLANS[later] ?? '' }]],
  };
};
