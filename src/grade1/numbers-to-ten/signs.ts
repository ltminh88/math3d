// "7 … 5": which sign stands between two numbers. The first tier shows the two groups under the
// numbers; after that the numbers stand alone. The signs always stand in the order >, <, =.
import { randInt } from '../../learning/seeded-rng';
import { type Grade1Generator, NO_PROMPT } from '../grade1-item';
import { signOptions } from '../sign-options';
import { pickThing } from './shared';

export const signs: Grade1Generator = (rng, tier) => {
  const thing = pickThing(rng);
  const a = tier === 1 ? randInt(rng, 0, 6) : randInt(rng, 0, 10);
  // Later tiers keep the numbers close, so a glance does not settle it.
  const apart =
    tier === 1 ? randInt(rng, -6, 6) : ([-2, -1, 0, 0, 1, 2][randInt(rng, 0, 5)] as number);
  const b = Math.min(tier === 1 ? 6 : 10, Math.max(0, a + apart));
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
  };
};
