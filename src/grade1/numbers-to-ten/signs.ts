// "7 … 5": which sign stands between two numbers. The first tier shows the two groups under the
// numbers; after that the numbers stand alone. The signs always stand in the order >, <, =.
// Zero is rare and never stands on both sides; "=" comes about a third of the time.
import { type Rng, randInt } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { type Grade1Generator, NO_PROMPT } from '../grade1-item';
import { signOptions } from '../sign-options';
import { pickThing } from './shared';

function pair(rng: Rng, tier: SkillTier): readonly [number, number] {
  const most = tier === 1 ? 6 : 10;
  for (;;) {
    const a = randInt(rng, 0, most);
    const apart =
      tier === 1
        ? randInt(rng, -most, most)
        : rng() < 1 / 3
          ? 0
          : ([-2, -1, 1, 2][randInt(rng, 0, 3)] as number);
    const b = a + apart;
    if (b < 0 || b > most) continue;
    if (a === 0 && b === 0) continue;
    // Zero at most one time in eight.
    if ((a === 0 || b === 0) && rng() < 0.75) continue;
    return [a, b];
  }
}

export const signs: Grade1Generator = (rng, tier) => {
  const thing = pickThing(rng);
  const [a, b] = pair(rng, tier);
  return {
    skillId: 'g1-signs',
    tier,
    story: { key: 'compareNumbers', params: { a, b } },
    steps: [{ kind: 'choice', prompt: NO_PROMPT, options: signOptions(a, b) }],
    work: [],
    ...(tier === 1
      ? { scene: { kind: 'g1-two-groups', thing, first: a, second: b, mode: 'apart' } as const }
      : {}),
    hints: [
      [{ key: tier === 1 ? 'lookCountGroups' : 'lookReadNumbers' }, { key: 'planSignPoints' }],
    ],
    numbers: `${a}…${b}`,
  };
};
