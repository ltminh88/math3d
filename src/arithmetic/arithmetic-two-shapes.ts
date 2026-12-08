// Two-shape picker (M7, question variety): one pickForm draw chooses a skill's
// first shape (its base generator) or its second shape, 50/50 at every tier.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import type { PracticeItem } from '../practice/practice-scene';
import type { ReasoningGenerator } from '../reasoning/reasoning-types';

export type ShapeGenerator = (rng: Rng, tier: SkillTier) => PracticeItem;

const TWO_SHAPES: readonly FormOption<'first' | 'second'>[] = [
  { form: 'first', minTier: 1 },
  { form: 'second', minTier: 1 },
];

export const twoShapes =
  (first: ReasoningGenerator, second: ShapeGenerator): ShapeGenerator =>
  (rng, tier) =>
    pickForm(rng, tier, TWO_SHAPES) === 'first' ? first(rng, tier) : second(rng, tier);
