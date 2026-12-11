// The `check` form of expr-order (M1): "a classmate worked this out — right or wrong?"
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { orderExpr } from './expression-generators';
import { pickName, reasoningItem, ref } from './reasoning-distractors';
import { MAX_NUMBER } from './reasoning-ranges';
import type { ReasoningItem } from './reasoning-types';

/** M1: "a classmate worked this out — right or wrong?" The claim is the right
 * value half the time and the order slip otherwise. R319: the slip must be a
 * real wrong value (0..100, not the answer) — the old code fell back to the
 * right value whenever the slip was out of range, so ~90% of claims were true.
 * Redraw the expression until the slip is usable, then flip a fair coin. */
export function exprCheck(rng: Rng, tier: SkillTier): ReasoningItem {
  for (let t = 0; t < 100; t++) {
    const e = orderExpr(rng, tier);
    const trapOk = e.trap >= 0 && e.trap <= MAX_NUMBER && e.trap !== e.value;
    if (!trapOk) continue;
    const who = pickName(rng);
    const claimed = rng() < 0.5 ? e.value : e.trap;
    return reasoningItem(
      'expr-order',
      tier,
      ref('exprCheck', { who, text: e.text, claimed }),
      [
        {
          kind: 'verdict',
          prompt: ref('askRightWrong'),
          statement: ref('stmtEq', { text: e.text, value: claimed }),
          answer: claimed === e.value,
          ...(claimed === e.value
            ? {}
            : { fix: { prompt: ref('fixEq', { text: e.text }), answer: e.value } }),
        },
      ],
      [e.part.value, e.value],
    );
  }
  // Unreachable in practice (a usable slip shows up within a few draws):
  // fall back to a true claim rather than an invalid one.
  const e = orderExpr(rng, tier);
  const who = pickName(rng);
  return reasoningItem(
    'expr-order',
    tier,
    ref('exprCheck', { who, text: e.text, claimed: e.value }),
    [
      {
        kind: 'verdict',
        prompt: ref('askRightWrong'),
        statement: ref('stmtEq', { text: e.text, value: e.value }),
        answer: true,
      },
    ],
    [e.part.value, e.value],
  );
}
