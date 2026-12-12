// expr-choose-sign (Math plan Phase 9, B42, B78): choose + − × : so that `a ? b = c`
// holds (T1 small numbers, b ≤ 5; T2 to 100), or both signs of `a ? b ? c = d` (T3,
// usual order of operations). Every sign (pair) is tried, so exactly one is right;
// : is only right when it divides exactly, and no divisor is below 2.
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { singleBlank } from './expr-choose-sign-single';
import { twoBlanks } from './expr-choose-sign-two';
import type { ReasoningGenerator } from './reasoning-types';

/** Bare expression or a one-line story, picked uniformly at every tier. */
const SIGN_FORMS: readonly FormOption<'bare' | 'story'>[] = [
  { form: 'bare', minTier: 1 },
  { form: 'story', minTier: 1 },
];

export const exprChooseSign: ReasoningGenerator = (rng, tier) => {
  const story = pickForm(rng, tier, SIGN_FORMS) === 'story';
  return tier === 3 ? twoBlanks(rng, tier, story) : singleBlank(rng, tier, story);
};
