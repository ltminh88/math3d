// div-reduce-times forms (Math plan Phase 9): the skill now also follows B27 ("giảm
// một số đi một số lần", numbers ≤ 100). Forms: the legacy 3-digit item (B37),
// giam-one-step (T1+: a bare number or two children) and the bớt–giảm contrast (T2+).
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import type { PracticeItem } from '../practice/practice-scene';
import { pickNames, pickNoun } from '../reasoning/reasoning-distractors';
import { TIER_RANGES } from '../reasoning/reasoning-ranges';
import type { ReasoningGenerator } from '../reasoning/reasoning-types';
import { contrastSteps, pickContrastPair } from '../reasoning/times-reduce-contrast';
import { arithmeticItem, numberStep, ref } from './arithmetic-distractors';
import { divReduceTimes } from './div-mental-generators';

const ID = 'div-reduce-times';

type ReduceForm = 'calc' | 'giam-one-step' | 'bot-vs-giam';

export const REDUCE_FORMS: readonly FormOption<ReduceForm>[] = [
  { form: 'calc', minTier: 1 },
  { form: 'giam-one-step', minTier: 1 },
  { form: 'bot-vs-giam', minTier: 2 },
];

function giamOneStep(rng: Rng, tier: SkillTier): PracticeItem {
  const n = pick(rng, TIER_RANGES[tier].factors);
  const q = randInt(rng, 2, Math.min(tier === 1 ? 10 : 20, Math.floor(100 / n)));
  const a = q * n;
  if (rng() < 0.5)
    return arithmeticItem(ID, tier, ref('giamBare', { a, n }), [numberStep(ref('askGetWhat'), q)]);
  const [who1, who2] = pickNames(rng);
  const item = pickNoun(rng);
  return arithmeticItem(ID, tier, ref('giamStory', { who1, who2, a, n, item }), [
    numberStep(ref('askWhoHas', { who: who2, item }), q),
  ]);
}

function botVsGiam(rng: Rng, tier: SkillTier): PracticeItem {
  const [a, n] = pickContrastPair(rng, TIER_RANGES[tier].factors);
  return arithmeticItem(
    ID,
    tier,
    ref('contrastStart', { a, n }),
    contrastSteps(rng, ['bot', 'giam'], a, n),
  );
}

const FORM_GENERATORS: Readonly<Record<ReduceForm, ReasoningGenerator>> = {
  calc: divReduceTimes,
  'giam-one-step': giamOneStep,
  'bot-vs-giam': botVsGiam,
};

export const divReduceTimesWithForms: ReasoningGenerator = (rng, tier) =>
  FORM_GENERATORS[pickForm(rng, tier, REDUCE_FORMS)](rng, tier);
