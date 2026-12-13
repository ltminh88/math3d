// True/false statements (KNTT T1 B25, B38, B39): a remainder, an expression value, "gấp mấy lần",
// "hơn bao nhiêu". A false statement always carries the misconception that produced it.
// choose-all-correct: tick every true statement of four; tf-explain: Đúng/Sai, then fix it.

import { BOX_ITEM_MAX, itemsWithin } from '../arithmetic/word-problem-noun-pools';
import { pick, type Rng, randInt, shuffle } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { BOX_NOUNS } from './div-rem-contexts';
import { reasoningItem, ref } from './reasoning-distractors';
import { MAX_NUMBER, REMAINDER_DIVISORS, TIER_RANGES } from './reasoning-ranges';
import type { ChoiceOption, Misconception, PromptRef, ReasoningGenerator } from './reasoning-types';
import { BASKET_MAX, BASKET_NOUNS } from './word-problem-compare-contexts';

type Kind = 'rem' | 'times' | 'more' | 'eq';

/** Symbolic statements or the same claims in words. */
const LOGIC_FORMS: readonly FormOption<'symbolic' | 'worded'>[] = [
  { form: 'symbolic', minTier: 1 },
  { form: 'worded', minTier: 1 },
];

interface Statement {
  label: PromptRef;
  truth: boolean;
  misconception?: Misconception;
  /** The right value a "fix" step asks for. */
  fix: { prompt: PromptRef; answer: number };
}

const KINDS: Readonly<Record<SkillTier, readonly Kind[]>> = {
  1: ['rem', 'times', 'more'],
  2: ['rem', 'times', 'more', 'eq'],
  3: ['rem', 'times', 'more', 'eq'],
};

function remStatement(rng: Rng, tier: SkillTier, truth: boolean, worded: boolean): Statement {
  const per = pick(rng, REMAINDER_DIVISORS[tier]);
  const r = randInt(rng, 1, per - 1);
  const q = randInt(rng, 2, Math.floor((MAX_NUMBER - r) / per));
  const total = q * per + r;
  const fix = { prompt: ref('fixRem', { total, per }), answer: r };
  const shown = truth ? { q, r } : { q: q - 1, r: r + per };
  const label = worded
    ? // The worded statement packs the noun into a box, so it stays within the
      // box cap for that noun (a ball never goes in a box).
      ref('stmtRemWords', {
        total,
        per,
        ...shown,
        item: pick(rng, itemsWithin(BOX_NOUNS, per, BOX_ITEM_MAX)),
      })
    : ref('stmtRem', { total, per, ...shown });
  return truth ? { label, truth, fix } : { label, truth, misconception: 'remainder-too-big', fix };
}

function compareStatement(
  rng: Rng,
  tier: SkillTier,
  kind: 'times' | 'more',
  truth: boolean,
  worded: boolean,
): Statement {
  const n = pick(
    rng,
    TIER_RANGES[tier].factors.filter((f) => f > 2),
  );
  // A worded statement puts the things in a basket (rổ): fruit only, at most 40.
  const small = randInt(rng, 2, worded ? Math.floor(BASKET_MAX / n) : Math.floor(MAX_NUMBER / n));
  const big = small * n;
  if (kind === 'times') {
    const fix = { prompt: ref('fixTimes', { big, small }), answer: n };
    const shown = truth ? n : big - small;
    const label = worded
      ? ref('stmtTimesWords', { big, small, n: shown, item: pick(rng, BASKET_NOUNS) })
      : ref('stmtTimes', { big, small, op: truth ? ':' : '−', n: shown });
    return truth
      ? { label, truth, fix }
      : { label, truth, misconception: 'difference-not-quotient', fix };
  }
  const fix = { prompt: ref('fixMore', { big, small }), answer: big - small };
  const shown = truth ? big - small : n;
  const label = worded
    ? ref('stmtMoreWords', { big, small, d: shown, item: pick(rng, BASKET_NOUNS) })
    : ref('stmtMore', { big, small, op: truth ? '−' : ':', d: shown });
  return truth
    ? { label, truth, fix }
    : { label, truth, misconception: 'quotient-not-difference', fix };
}

function eqStatement(rng: Rng, tier: SkillTier, truth: boolean, worded: boolean): Statement {
  const b = randInt(rng, 2, 9);
  const c = randInt(rng, 2, Math.floor(50 / b));
  const a = randInt(rng, 1, Math.min(MAX_NUMBER - b * c, Math.floor(MAX_NUMBER / c) - b));
  const brackets = tier === 3 && rng() < 0.5;
  const text = brackets ? `(${a} + ${b}) × ${c}` : `${a} + ${b} × ${c}`;
  const value = brackets ? (a + b) * c : a + b * c;
  const wrong = brackets ? a + b * c : (a + b) * c;
  const fix = { prompt: ref('fixEq', { text }), answer: value };
  const shown = truth ? value : wrong;
  const label = worded
    ? ref('stmtEqWords', { text, value: shown })
    : ref('stmtEq', { text, value: shown });
  if (truth) return { label, truth, fix };
  const misconception = brackets ? 'ignore-brackets' : 'left-to-right';
  return { label, truth, misconception, fix };
}

function statement(
  rng: Rng,
  tier: SkillTier,
  kind: Kind,
  truth: boolean,
  worded: boolean,
): Statement {
  if (kind === 'rem') return remStatement(rng, tier, truth, worded);
  if (kind === 'eq') return eqStatement(rng, tier, truth, worded);
  return compareStatement(rng, tier, kind, truth, worded);
}

export const chooseAllCorrect: ReasoningGenerator = (rng, tier) => {
  const worded = pickForm(rng, tier, LOGIC_FORMS) === 'worded';
  const kinds = shuffle(rng, [...KINDS[tier], ...KINDS[tier]]).slice(0, 4);
  const truths = kinds.map(() => rng() < 0.5);
  if (!truths.includes(true)) truths[randInt(rng, 0, 3)] = true;
  const seen = new Set<string>();
  const options: ChoiceOption[] = kinds.map((kind, i) => {
    let s = statement(rng, tier, kind, truths[i] as boolean, worded);
    // Redraw the rare exact repeat so the four statements stay distinct.
    while (seen.has(JSON.stringify(s.label))) s = statement(rng, tier, kind, s.truth, worded);
    seen.add(JSON.stringify(s.label));
    return s.truth
      ? { id: `o${i}`, label: s.label, correct: true }
      : {
          id: `o${i}`,
          label: s.label,
          correct: false,
          misconception: s.misconception as Misconception,
        };
  });
  const steps = [{ kind: 'multi' as const, prompt: ref('pickAllTrue'), options }];
  return reasoningItem(
    'choose-all-correct',
    tier,
    ref(worded ? 'chooseAllWords' : 'chooseAll'),
    steps,
  );
};

export const tfExplain: ReasoningGenerator = (rng, tier) => {
  // R312/R313: tf-explain already meets the M0 threshold, so it is NOT in M1's
  // scope — no worded form here (choose-all-correct keeps its worded form).
  const truth = rng() < 0.5;
  const s = statement(rng, tier, pick(rng, KINDS[tier]), truth, false);
  const step = {
    kind: 'verdict' as const,
    prompt: ref('isItTrue'),
    statement: s.label,
    answer: truth,
    ...(truth ? {} : { fix: s.fix }),
  };
  return reasoningItem('tf-explain', tier, ref('tfExplain'), [step], [s.fix.answer]);
};
