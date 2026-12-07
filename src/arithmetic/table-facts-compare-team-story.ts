// table-facts-compare, second shape (M7): two class groups bring bags of candy,
// plates of cakes or vases of flowers, so many in each — which group has more?
// The same two table facts as compare-two (multiplications only: per container
// from the tier's tables, 2–10 containers), equal one draw in four. The tempting
// wrong team is the one with more containers — comparing the first numbers only.
import { pick, type Rng, shuffle } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PracticeItem } from '../practice/practice-scene';
import type { ChoiceOption } from '../reasoning/reasoning-types';
import { arithmeticItem, ref } from './arithmetic-distractors';
import { pickMulFact, type TableFact } from './table-fact-pickers';
import { equalPairs } from './table-facts-compare-generators';

const TEAM_STORIES: readonly { story: string; ask: string }[] = [
  { story: 'cmpCandyBags', ask: 'askTeamMoreCandy' },
  { story: 'cmpCakePlates', ask: 'askTeamMoreCakes' },
  { story: 'cmpFlowerVases', ask: 'askTeamMoreFlowers' },
];

type TeamKey = 'optTeamOne' | 'optTeamTwo' | 'optTeamsEqual';

const winner = (x: number, y: number): TeamKey =>
  x > y ? 'optTeamOne' : x < y ? 'optTeamTwo' : 'optTeamsEqual';

/** Per container is the table number, the container count the other factor. */
const split = (f: TableFact): { per: number; groups: number } => ({
  per: f.first,
  groups: f.value / f.first,
});

export function compareTeams(rng: Rng, tier: SkillTier): PracticeItem {
  let left = pickMulFact(rng, tier);
  let right = pickMulFact(rng, tier);
  if (rng() < 0.25) {
    const { twins, others } = equalPairs(tier);
    [left, right] = pick(rng, others.length > 0 && rng() < 2 / 3 ? others : twins);
  }
  for (let t = 0; t < 20 && right.expr === left.expr; t++) right = pickMulFact(rng, tier);
  const one = split(left);
  const two = split(right);
  const correct = winner(left.value, right.value);
  const naive = winner(one.groups, two.groups);
  const options: ChoiceOption[] = (['optTeamOne', 'optTeamTwo', 'optTeamsEqual'] as const).map(
    (key, i) =>
      key === correct
        ? { id: `o${i}`, label: ref(key), correct: true }
        : {
            id: `o${i}`,
            label: ref(key),
            correct: false,
            misconception: key === naive ? 'compare-factors' : 'wrong-sign',
          },
  );
  const { story, ask } = pick(rng, TEAM_STORIES);
  const params = { g1: one.groups, p1: one.per, g2: two.groups, p2: two.per };
  return arithmeticItem('table-facts-compare', tier, ref(story, params), [
    { kind: 'choice', prompt: ref(ask), options: shuffle(rng, options) },
  ]);
}
