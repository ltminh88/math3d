// Match each person to where they work (stage 20): three jobs on the left, three
// places on the right, both in words. No job on the card could be done at another
// job's place either, alsoAt counted, and the right side never stands already in its
// right order. The job table comes in as a parameter.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef } from '../reasoning/reasoning-types';
import type { JobPlace } from './job-place';
import { makeVietItem, type VietItem } from './viet-item';
import { shuffled } from './viet-pick';

const hint = (key: string): PromptRef => ({ key });

/** Two jobs may stand on one card: different jobs, different places, and neither
 * person works at the other's place. */
const standsWith = (one: JobPlace, other: JobPlace): boolean =>
  one.job !== other.job &&
  one.place !== other.place &&
  !(one.alsoAt?.includes(other.place) ?? false) &&
  !(other.alsoAt?.includes(one.place) ?? false);

function pickThree(rng: Rng, table: readonly JobPlace[]): JobPlace[] {
  for (let tries = 0; tries < 200; tries++) {
    const chosen: JobPlace[] = [];
    for (const one of shuffled(rng, table)) {
      if (chosen.length >= 3) break;
      if (chosen.every((other) => standsWith(one, other))) chosen.push(one);
    }
    if (chosen.length === 3) return chosen;
  }
  throw new Error('viet match-job: no three jobs that stand together');
}

/** Three jobs of the table can stand on one card. */
export const matchJobUsable = (table: readonly JobPlace[]): boolean => {
  try {
    pickThree(() => 0.5, table);
    return true;
  } catch {
    return false;
  }
};

export function matchJob(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly JobPlace[],
): VietItem {
  const chosen = pickThree(rng, table);
  let right = shuffled(rng, chosen);
  for (let tries = 0; tries < 10 && right.every((one, at) => one === chosen[at]); tries++)
    right = shuffled(rng, chosen);
  return makeVietItem(
    stage,
    tier,
    'match-job',
    chosen.map((one) => one.job).join(' / '),
    {
      key: 'matchJob',
      params: {
        words: [...chosen.map((one) => one.job), ...right.map((one) => one.place)].join(', '),
      },
    },
    [
      {
        kind: 'match',
        prompt: { key: '' },
        left: chosen.map((one) => ({ key: 'word', params: { word: one.job } })),
        right: right.map((one) => ({ label: { key: 'word', params: { word: one.place } } })),
        pairs: chosen.map((one) => right.indexOf(one)),
      },
    ],
    [hint('hintMatchJob'), hint('hintMatchJobWhere')],
  );
}
