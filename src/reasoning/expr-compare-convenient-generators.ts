// Math plan Phase 9 forms inside the expression skills (B38, B40, B42): expr-order gains
// `compare-expr` (T2+: two expressions, < = >) and expr-brackets gains `convenient`
// (T2+: a + b + c or 2 × n × 5 where one pair makes a round number). The legacy item
// stays the other form. Every partial result stays within 0..100.
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { exprBracketsStory } from './expr-brackets-story-generators';
import { exprCheck } from './expr-check-generators';
import { compareExpr } from './expr-compare-generators';
import { convenient } from './expr-convenient-generators';
import { exprFilterBrackets, exprFilterOrder } from './expr-filter-generators';
import { exprBrackets, exprOrder } from './expression-generators';
import type { ReasoningGenerator } from './reasoning-types';

const ORDER_FORMS: readonly FormOption<'value' | 'compare-expr' | 'check' | 'filter'>[] = [
  { form: 'value', minTier: 1 },
  { form: 'compare-expr', minTier: 2 },
  { form: 'check', minTier: 1 },
  { form: 'filter', minTier: 3 },
];
const BRACKET_FORMS: readonly FormOption<'value' | 'convenient' | 'story' | 'filter'>[] = [
  { form: 'value', minTier: 1 },
  { form: 'convenient', minTier: 2 },
  { form: 'story', minTier: 1 },
  { form: 'filter', minTier: 3 },
];

export const exprOrderWithForms: ReasoningGenerator = (rng, tier) => {
  const form = pickForm(rng, tier, ORDER_FORMS);
  if (form === 'compare-expr') return compareExpr(rng, tier);
  if (form === 'check') return exprCheck(rng, tier);
  if (form === 'filter') return exprFilterOrder(rng, tier);
  return exprOrder(rng, tier);
};

export const exprBracketsWithForms: ReasoningGenerator = (rng, tier) => {
  const form = pickForm(rng, tier, BRACKET_FORMS);
  if (form === 'convenient') return convenient(rng, tier);
  if (form === 'story') return exprBracketsStory(rng, tier);
  if (form === 'filter') return exprFilterBrackets(rng, tier);
  return exprBrackets(rng, tier);
};
