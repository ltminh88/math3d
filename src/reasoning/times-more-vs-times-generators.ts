// times-more-vs-times (Math plan Phase 9, B24 and B27; B29 through its mix): "gấp n
// lần" and "giảm đi n lần" in one step (T1+, a bare number or two children), the
// thêm–gấp and bớt–giảm contrasts (T2+) and a two-step chain gấp/giảm then thêm/bớt
// (T3). Every number stays within 0..100.
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { numberStep, reasoningItem, ref } from './reasoning-distractors';
import { MAX_NUMBER, TIER_RANGES } from './reasoning-ranges';
import type { ReasoningGenerator, ReasoningItem } from './reasoning-types';
import { type ContrastOp, contrastSteps, pickContrastPair } from './times-reduce-contrast';
import { gapOneStep, giamOneStep } from './times-reduce-one-step';

const ID = 'times-more-vs-times';

type TimesForm = 'gap-one-step' | 'giam-one-step' | 'them-vs-gap' | 'bot-vs-giam' | 'chain';

export const TIMES_FORMS: readonly FormOption<TimesForm>[] = [
  { form: 'gap-one-step', minTier: 1 },
  { form: 'giam-one-step', minTier: 1 },
  { form: 'them-vs-gap', minTier: 2 },
  { form: 'bot-vs-giam', minTier: 2 },
  { form: 'chain', minTier: 3 },
];

function contrast(pair: readonly [ContrastOp, ContrastOp]): ReasoningGenerator {
  return (rng, tier) => {
    const [a, n] = pickContrastPair(rng, TIER_RANGES[tier].factors);
    return reasoningItem(ID, tier, ref('contrastStart', { a, n }), contrastSteps(rng, pair, a, n));
  };
}

/** a → gấp/giảm n lần → ? → thêm/bớt d → ?, every box a whole number in 1..100. */
function chain(rng: Rng, tier: SkillTier): ReasoningItem {
  for (let t = 0; t < 500; t++) {
    const n = pick(rng, TIER_RANGES[tier].factors);
    const times = rng() < 0.5;
    const base = randInt(rng, 2, 20);
    const [a, first] = times ? [base, base * n] : [base * n, base];
    const add = rng() < 0.5;
    const d = randInt(rng, 2, 20);
    const second = add ? first + d : first - d;
    if (a > MAX_NUMBER || first > MAX_NUMBER || second < 1 || second > MAX_NUMBER) continue;
    const key = `chain${times ? 'Gap' : 'Giam'}${add ? 'Them' : 'Bot'}`;
    return reasoningItem(
      ID,
      tier,
      ref(key, { a, n, d }),
      [numberStep(ref('askChainFirst'), first), numberStep(ref('askChainSecond'), second)],
      [first, second],
    );
  }
  return reasoningItem(
    ID,
    tier,
    ref('chainGapBot', { a: 6, n: 3, d: 4 }),
    [numberStep(ref('askChainFirst'), 18), numberStep(ref('askChainSecond'), 14)],
    [18, 14],
  );
}

const FORM_GENERATORS: Readonly<Record<TimesForm, ReasoningGenerator>> = {
  'gap-one-step': gapOneStep,
  'giam-one-step': giamOneStep,
  'them-vs-gap': contrast(['them', 'gap']),
  'bot-vs-giam': contrast(['bot', 'giam']),
  chain,
};

export const timesMoreVsTimes: ReasoningGenerator = (rng, tier) =>
  FORM_GENERATORS[pickForm(rng, tier, TIMES_FORMS)](rng, tier);
