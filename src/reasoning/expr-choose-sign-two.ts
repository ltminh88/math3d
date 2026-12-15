// The two-blank form of expr-choose-sign (T3): both signs of `a ? b ? c = d`,
// bare or a one-line story.
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { nounsWithinCap } from './child-noun-caps';
import { BOX_NOUNS } from './div-rem-contexts';
import {
  allCombos,
  evaluate,
  ID,
  isProduct,
  leftToRight,
  near,
  SIGNS,
  type Sign,
  signStep,
  whole,
} from './expr-choose-sign-helpers';
import { pickName, reasoningItem, ref } from './reasoning-distractors';
import type { Misconception } from './reasoning-types';

/** Story key for two blanks: the name follows the BLANK order (left to right as
 * written), so the story can always tell the first blank's event first: the
 * old group-first names made the story tell the second blank's event first
 * in 21% of tier-3 stories, and the same key served two shapes with different
 * roles for x and z. (x, y, r) is still the first-computed group. */
const OP_NAME: Record<Sign, 'Add' | 'Sub' | 'Mul' | 'Div'> = {
  '+': 'Add',
  '−': 'Sub',
  '×': 'Mul',
  ':': 'Div',
};

export function twoBlanks(rng: Rng, tier: SkillTier, story: boolean) {
  let nums = [4, 5, 3];
  let shown = story ? [4, 3, 5] : [4, 5, 3];
  let ops: Sign[] = ['+', '×'];
  let target = 19;
  // The two signs are drawn ONCE before the retry loop (same reason as in
  // singleBlank — a rejected draw must not redraw the signs, or the 16
  // sign pairs drift and the rarest pair starves).
  const tryOps = [pick(rng, SIGNS), pick(rng, SIGNS)] as [Sign, Sign];
  for (let t = 0; t < 1000; t++) {
    const tryNums = [randInt(rng, 2, 20), randInt(rng, 2, 9), randInt(rng, 2, 9)];
    const { value, parts } = evaluate(tryNums, tryOps);
    if (!whole(value) || !parts.every(whole)) continue;
    // In a SubDiv story the child packs {n1} of their {n0} items
    // into boxes and gives one box away, so the packed amount must not exceed
    // what they have — otherwise the story divides more than the child owns.
    if (tryOps[0] === '−' && tryOps[1] === ':' && (tryNums[1] as number) > (tryNums[0] as number))
      continue;
    // A tier-3 child does not own more than ~40 of one thing, so a story
    // keeps the intermediate amount and the answer at or below 40 (the bare
    // form keeps the full range). A story never ends with "còn lại 0".
    if (story && ((parts[0] as number) > 40 || value > 40)) continue;
    if (story && value < 1) continue;
    // A two-blank Mul story opens with "{who} has {x} boxes" where
    // x is the first operand (up to 20); a child does not pack 20 boxes.
    if (story && tryOps[0] === '×' && (tryNums[0] as number) > 10) continue;
    // "Cả nhóm có 2 bạn, kể cả bạn …" is the child and one friend, not a group.
    if (story && tryOps[0] === '×' && tryOps[1] === '×' && (tryNums[2] as number) < 3) continue;
    // Every sharing in a story gives at least 2 per friend/box.
    // A division result is the intermediate amount when the division is the
    // first blank or computes first, otherwise the answer.
    const divResults: number[] = [];
    if (tryOps[0] === ':') divResults.push(parts[0] as number);
    if (tryOps[1] === ':') divResults.push(isProduct(tryOps[0]) ? value : (parts[0] as number));
    if (story && divResults.some((d) => d < 2)) continue;
    // A story's box group reads per-box ? boxes (amount taken × times), so
    // the displayed numbers swap that pair; the bare form keeps its order.
    // Uniqueness is checked on the numbers the child actually sees.
    const tryShown = [...tryNums];
    if (story && tryOps[0] === '×')
      [tryShown[0], tryShown[1]] = [tryNums[1] as number, tryNums[0] as number];
    else if (story && tryOps[1] === '×' && !isProduct(tryOps[0]))
      [tryShown[1], tryShown[2]] = [tryNums[2] as number, tryNums[1] as number];
    if (allCombos(2).filter((c) => near(evaluate(tryShown, c).value, value)).length !== 1) continue;
    [nums, shown, ops, target] = [tryNums, tryShown, tryOps, value];
    break;
  }
  const ltrAt = (k: number, s: Sign): boolean =>
    SIGNS.some((o) => near(leftToRight(shown, k === 0 ? [s, o] : [o, s]), target));
  const tag =
    (k: number) =>
    (s: Sign): Misconception =>
      ltrAt(k, s) ? 'left-to-right' : 'sign-mismatch';
  const text = `${shown[0]} ? ${shown[1]} ? ${shown[2]} = ${target}`;
  if (!story) {
    return reasoningItem(ID, tier, ref('chooseSignTwo', { text }), [
      signStep('askSignFirst', ops[0] as Sign, tag(0)),
      signStep('askSignSecond', ops[1] as Sign, tag(1)),
    ]);
  }
  // (x, y, r) is the first-computed group; z is the other operand. The story
  // key follows the blank order (see the comment on OP_NAME above).
  const [o1, o2] = ops as [Sign, Sign];
  const rightFirst = isProduct(o2) && !isProduct(o1);
  const { parts } = evaluate(nums, ops);
  const intermediate = parts[0] as number;
  const [n0, n1, n2] = nums as [number, number, number];
  const [x, y, r, z] = rightFirst ? [n1, n2, intermediate, n0] : [n0, n1, intermediate, n2];
  // What the child holds: r, what it starts with (z when the second sign computes first, x
  // unless x counts boxes) and the answer, except a MulMul answer, which is the whole group's.
  const start = rightFirst ? z : isProduct(o1) ? 0 : x;
  const held = Math.max(r, start, o1 === '×' && o2 === '×' ? 0 : target);
  return reasoningItem(
    ID,
    tier,
    ref(`chooseSignTwoStory${OP_NAME[o1]}${OP_NAME[o2]}`, {
      who: pickName(rng),
      x,
      y,
      r,
      z,
      target,
      // Every two-blank story packs the noun into boxes at some point,
      // so the noun always comes from BOX_NOUNS (no flowers, books or balls).
      item: pick(rng, nounsWithinCap(BOX_NOUNS, held)),
      text,
    }),
    [
      signStep('askSignFirst', ops[0] as Sign, tag(0)),
      signStep('askSignSecond', ops[1] as Sign, tag(1)),
    ],
  );
}
