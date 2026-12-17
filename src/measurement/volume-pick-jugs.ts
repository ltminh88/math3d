// Choosing two full jugs that pour exactly the amount asked for, the
// volume twin of choosing two balance weights. The jug sizes are real
// measuring jugs, but unlike the weights their pair sums are not all
// distinct (250 + 50 and 200 + 100 both make 300), so the two jugs shown
// alongside the answer are picked to keep exactly one working pair on
// screen — a child is never marked wrong for a pair that also works.
// A spare jug holding exactly the amount is also left out: one jug
// would already pour it, so asking for two would make no sense.
import type { GeoItem } from '../geometry/geo-scene-types';
import { geoItem, scene } from '../geometry/geometry-distractors';
import { pick, type Rng, shuffle } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { ref } from '../reasoning/reasoning-distractors';
import type { ChoiceOption, Misconception } from '../reasoning/reasoning-types';

/** Real measuring-jug sizes a kitchen actually has, in millilitres. */
export const JUG_SIZES = [500, 250, 200, 100, 50] as const;

const pairsMaking = (sizes: readonly number[], x: number): number => {
  let count = 0;
  for (let a = 0; a < sizes.length; a++)
    for (let b = a + 1; b < sizes.length; b++)
      if ((sizes[a] as number) + (sizes[b] as number) === x) count++;
  return count;
};

/** Four jugs on screen, two of them the answer: the amount runs from
 * 150 ml (100 + 50) to 750 ml (500 + 250), well inside the tier's range.
 * The scene is the empty litre jug, so it gives nothing away. */
export const pickJugsForm = (rng: Rng, skillId: string, tier: SkillTier): GeoItem => {
  const [j1, j2] = shuffle(rng, [...JUG_SIZES]).slice(0, 2) as [number, number];
  const x = j1 + j2;
  const rest = JUG_SIZES.filter((j) => j !== j1 && j !== j2);
  const sparePairs: [number, number][] = [];
  for (let a = 0; a < rest.length; a++)
    for (let b = a + 1; b < rest.length; b++) {
      const pair = [rest[a] as number, rest[b] as number] as [number, number];
      if (pair.includes(x)) continue;
      if (pairsMaking([j1, j2, ...pair], x) === 1) sparePairs.push(pair);
    }
  const options: ChoiceOption[] = shuffle(
    rng,
    [j1, j2, ...pick(rng, sparePairs)].map((j) => ({
      id: `j${j}`,
      label: ref('q_ml', { n: j }),
      correct: j === j1 || j === j2,
      ...(j === j1 || j === j2 ? {} : { misconception: 'wrong-step' as Misconception }),
    })),
  );
  return geoItem(
    skillId,
    tier,
    ref('mlPickJugs', { x }),
    [{ kind: 'multi', prompt: ref('askPickJugs'), options }],
    scene({ kind: 'jug', capacity: 1000, marks: 10, level: 0 }, 32),
    'ml',
    [x],
  );
};
