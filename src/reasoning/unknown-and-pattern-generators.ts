// Find the unknown (KNTT T1 B3, B13) and number patterns (dãy số, luyện tập). Tier 3 unknowns
// need a calculation on the other side first; tier 3 patterns hide a middle term too.
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { numberChoiceStep, numberStep, reasoningItem, ref } from './reasoning-distractors';
import { MAX_NUMBER, TIER_RANGES } from './reasoning-ranges';
import type { PromptRef, ReasoningGenerator, ReasoningStep } from './reasoning-types';

const ASK_X = ref('askUnknown');

/** Phase 02: the same unknown in two wordings ("Dấu ? là số nào?" / "Tìm số còn thiếu:"). */
const unknownStory = (rng: Rng, text: string) =>
  ref(pick(rng, ['unknownEq', 'unknownEqFind'] as const), { text });

/** Steps to the unknown `x`; a story passes its own question as `ask`. */
export function unknownSteps(
  rng: () => number,
  tier: SkillTier,
  x: number,
  trap: number,
  part?: { text: string; value: number },
  ask: PromptRef = ASK_X,
): ReasoningStep[] {
  if (tier === 1)
    return [numberChoiceStep(rng, ask, x, [{ value: trap, misconception: 'wrong-inverse' }])];
  if (tier === 2 || !part) return [numberStep(ask, x)];
  return [numberStep(ref('askPart', { text: part.text }), part.value), numberStep(ask, x)];
}

/** `? + a = s`, `a + ? = s`, `s − ? = b`, `? − a = b`; tier 3: `? − a = b × c`. */
export const unknownAddSub: ReasoningGenerator = (rng, tier) => {
  const cap = Math.min(TIER_RANGES[tier].maxAddend + 10, MAX_NUMBER);
  if (tier === 3) {
    const b = randInt(rng, 2, 9);
    const c = randInt(rng, 2, Math.floor(60 / b));
    const a = randInt(rng, 1, MAX_NUMBER - b * c);
    const text = `? − ${a} = ${b} × ${c}`;
    const steps = unknownSteps(rng, tier, b * c + a, 0, { text: `${b} × ${c}`, value: b * c });
    return reasoningItem('unknown-add-sub', tier, unknownStory(rng, text), steps, [
      b * c,
      b * c + a,
    ]);
  }
  const s = randInt(rng, 10, cap);
  const a = randInt(rng, 1, s - 1);
  const form = randInt(rng, 0, tier === 1 ? 1 : 3);
  const [text, x, trap] = [
    [`? + ${a} = ${s}`, s - a, s + a],
    [`${a} + ? = ${s}`, s - a, s + a],
    [`${s} − ? = ${a}`, s - a, s + a],
    [`? − ${a} = ${s - a}`, s, s - 2 * a],
  ][form] as [string, number, number];
  const steps = unknownSteps(rng, tier, x, trap);
  return reasoningItem('unknown-add-sub', tier, unknownStory(rng, text), steps, [x]);
};

/** `? × n = p`, `n × ? = p`, `p : ? = q`, `? : n = q`; tier 3: `? × n = a + b`. */
export const unknownMulDiv: ReasoningGenerator = (rng, tier) => {
  const factors = TIER_RANGES[tier].factors;
  const n = pick(rng, factors);
  const q = randInt(rng, 2, tier === 1 ? 5 : Math.min(10, Math.floor(MAX_NUMBER / n)));
  const p = n * q;
  if (tier === 3) {
    const a = randInt(rng, 1, p - 1);
    const text = `? × ${n} = ${a} + ${p - a}`;
    const steps = unknownSteps(rng, tier, q, 0, { text: `${a} + ${p - a}`, value: p });
    return reasoningItem('unknown-mul-div', tier, unknownStory(rng, text), steps, [p, q]);
  }
  const form = randInt(rng, 0, 3);
  const [text, x, trap] = [
    [`? × ${n} = ${p}`, q, p - n],
    [`${n} × ? = ${p}`, q, p - n],
    [`${p} : ? = ${q}`, n, p - q],
    [`? : ${n} = ${q}`, p, q - n > 0 ? q - n : n + q],
  ][form] as [string, number, number];
  const steps = unknownSteps(rng, tier, x, trap);
  return reasoningItem('unknown-mul-div', tier, unknownStory(rng, text), steps, [x]);
};
