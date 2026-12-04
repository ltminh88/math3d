// times-more-vs-times (Math plan Phase 9, B24; B29 through its mix): "gấp n lần" in
// one step (T1+, a bare number or two children), the thêm–gấp contrast (T2+) and a
// two-step chain gấp/giảm then thêm/bớt (T3). Every number stays within 0..100.
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { numberStep, pickNames, pickNoun, reasoningItem, ref } from './reasoning-distractors';
import { MAX_NUMBER, TIER_RANGES } from './reasoning-ranges';
import type { ReasoningGenerator, ReasoningItem } from './reasoning-types';
import { contrastSteps, pickContrastPair } from './times-reduce-contrast';

const ID = 'times-more-vs-times';

type TimesForm = 'gap-one-step' | 'them-vs-gap' | 'chain';

export const TIMES_FORMS: readonly FormOption<TimesForm>[] = [
  { form: 'gap-one-step', minTier: 1 },
  { form: 'them-vs-gap', minTier: 2 },
  { form: 'chain', minTier: 3 },
];

const MAX_BASE: Readonly<Record<SkillTier, number>> = { 1: 10, 2: 20, 3: 25 };

function gapOneStep(rng: Rng, tier: SkillTier): ReasoningItem {
  let [a, n] = [4, 3];
  for (let t = 0; t < 500; t++) {
    n = pick(rng, TIER_RANGES[tier].factors);
    a = randInt(rng, 2, MAX_BASE[tier]);
    if (a * n <= MAX_NUMBER) break;
  }
  if (rng() < 0.5)
    return reasoningItem(ID, tier, ref('gapBare', { a, n }), [
      numberStep(ref('askGetWhat'), a * n),
    ]);
  const [who1, who2] = pickNames(rng);
  const item = pickNoun(rng);
  return reasoningItem(ID, tier, ref('gapStory', { who1, who2, a, n, item }), [
    numberStep(ref('askWhoHas', { who: who2, item }), a * n),
  ]);
}

function themVsGap(rng: Rng, tier: SkillTier): ReasoningItem {
  const [a, n] = pickContrastPair(rng, TIER_RANGES[tier].factors);
  return reasoningItem(
    ID,
    tier,
    ref('contrastStart', { a, n }),
    contrastSteps(rng, ['them', 'gap'], a, n),
  );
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
  'them-vs-gap': themVsGap,
  chain,
};

export const timesMoreVsTimes: ReasoningGenerator = (rng, tier) =>
  FORM_GENERATORS[pickForm(rng, tier, TIMES_FORMS)](rng, tier);
