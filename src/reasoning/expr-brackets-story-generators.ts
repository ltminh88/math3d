// The `story` form of expr-brackets (M1): pick the expression that fits a short story,
// then work it out.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { evalExpr } from './expression-eval';
import { bracketExpr } from './expression-generators';
import {
  expressionChoiceStep,
  numberStep,
  pickName,
  reasoningItem,
  ref,
} from './reasoning-distractors';
import type { ReasoningItem } from './reasoning-types';

/** M1: pick the expression that fits a short story, then work it out. The story key
 * follows the bracket shape, so each shape is its own situation. R321 NB4: the
 * Sub story redraws until the stash is at most 40 sweets, each gift at most 30
 * and at least one sweet is left; the MulSub story redraws until the gift is at
 * most 40 and at least one marble is left. R322 B4: the Div story redraws until
 * each child has at most 40 sweets and the share is at most 40 (a+b ≤ 80 with
 * c ≥ 2 already implies the share, but the check states it). R322 B2: the
 * owner is never Bình, because the Sub/MulSub stories give sweets to Bình.
 * R323 R4-B2: the MulSub story redraws until the child OWNS at most 40 marbles
 * in total, c*(a+b) ≤ 40 (the gift alone was already capped, but the total
 * reached 100). R323 nit: the story shape is drawn once and kept — redrawing
 * the whole expression re-rolled the shape, so the unconstrained Mul shape
 * crowded out Sub/Div (55/29/15% at T1/T2); the loop now retries within the
 * same shape, so the shapes stay even. The budget is 300 tries because a
 * same-shape retry accepts less often than a free re-roll. */
export function exprBracketsStory(rng: Rng, tier: SkillTier): ReasoningItem {
  let e = bracketExpr(rng, tier);
  const form = e.form;
  for (let t = 0; t < 300; t++) {
    const { a, b, c, d } = e.nums;
    const ok =
      e.form === form &&
      (e.form === 1
        ? a <= 40 && b <= 40 && e.value >= 1 && e.value <= 40
        : e.form === 2
          ? a <= 40 && b <= 30 && c <= 30 && e.value >= 1
          : e.form === 3
            ? c * (a + b) <= 40 && d <= 40 && e.value >= 1
            : true);
    if (ok) break;
    e = bracketExpr(rng, tier);
  }
  const { a, b, c, d } = e.nums;
  const [key, allTraps] = [
    [
      'exprBracketsStoryMul',
      [
        { value: `${a} + ${b} × ${c}`, misconception: 'ignore-brackets' as const },
        { value: `${a} × (${b} + ${c})`, misconception: 'wrong-step' as const },
        { value: `(${a} × ${b}) + ${c}`, misconception: 'wrong-step' as const },
      ],
    ],
    [
      'exprBracketsStoryDiv',
      [
        { value: `${a} + ${b} : ${c}`, misconception: 'ignore-brackets' as const },
        { value: `(${a} + ${b}) × ${c}`, misconception: 'wrong-inverse' as const },
        { value: `(${a} × ${b}) : ${c}`, misconception: 'wrong-step' as const },
      ],
    ],
    [
      'exprBracketsStorySub',
      [
        { value: `${a} − ${b} + ${c}`, misconception: 'ignore-brackets' as const },
        { value: `${a} + (${b} + ${c})`, misconception: 'wrong-inverse' as const },
        { value: `(${a} + ${b}) − ${c}`, misconception: 'wrong-step' as const },
      ],
    ],
    [
      'exprBracketsStoryMulSub',
      [
        { value: `${a} + ${b} × ${c} − ${d}`, misconception: 'ignore-brackets' as const },
        // Adds d instead of subtracting it: always non-negative (grade 3 has
        // no negative numbers) and never equal to the answer.
        { value: `(${a} + ${b}) × (${c} + ${d})`, misconception: 'wrong-step' as const },
        { value: `(${a} + ${b}) × ${c} + ${d}`, misconception: 'wrong-step' as const },
      ],
    ],
  ][e.form] as [
    string,
    { value: string; misconception: 'ignore-brackets' | 'wrong-inverse' | 'wrong-step' }[],
  ];
  // A trap that evaluates to the correct value would mark a child wrong for
  // the right number (e.g. Mul trap `a × (b + c)` when a == c). Drop such
  // traps; the choice step still has 3–4 options (oracle allows 3).
  const traps = allTraps.filter((t) => evalExpr(t.value) !== e.value);
  // R322 B2: the Sub and MulSub stories give sweets to "Bình", so the owner
  // must never be Bình — otherwise the child gives sweets to themself. (The
  // Mul/Div stories use fixed names and ignore this param.)
  let who = pickName(rng);
  while (who === 'Bình') who = pickName(rng);
  return reasoningItem(
    'expr-brackets',
    tier,
    // R321 NB4: the Sub and MulSub stories name the child who owns the sweets
    // (and the boxes) — the old stories opened with a nameless "Bạn có".
    ref(key, { a, b, c, d, who, text: e.text }),
    [
      expressionChoiceStep(rng, ref('pickExpr'), e.text, traps),
      numberStep(ref('askValue'), e.value),
    ],
    [e.part.value, e.value],
  );
}
