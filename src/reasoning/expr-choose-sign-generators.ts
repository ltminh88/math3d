// expr-choose-sign (Math plan Phase 9, B42, B78): choose + − × : so that `a ? b = c`
// holds (T1 small numbers, b ≤ 5; T2 to 100), or both signs of `a ? b ? c = d` (T3,
// usual order of operations). Every sign (pair) is tried, so exactly one is right;
// : is only right when it divides exactly, and no divisor is below 2.
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { BOX_NOUNS, GROUP_NOUNS } from './div-rem-contexts';
import { pickName, pickNames, reasoningItem, ref } from './reasoning-distractors';
import { MAX_NUMBER } from './reasoning-ranges';
import type {
  Misconception,
  PromptRef,
  ReasoningGenerator,
  ReasoningStep,
} from './reasoning-types';

const ID = 'expr-choose-sign';
const SIGNS = ['+', '−', '×', ':'] as const;
type Sign = (typeof SIGNS)[number];

/** Bare expression or a one-line story, picked uniformly at every tier. */
const SIGN_FORMS: readonly FormOption<'bare' | 'story'>[] = [
  { form: 'bare', minTier: 1 },
  { form: 'story', minTier: 1 },
];

const apply = (x: number, op: Sign, y: number): number =>
  op === '+' ? x + y : op === '−' ? x - y : op === '×' ? x * y : x / y;

const isProduct = (op: Sign): boolean => op === '×' || op === ':';

/** Exact value with × and : first; the partial results a child writes, in order. */
function evaluate(
  nums: readonly number[],
  ops: readonly Sign[],
): { value: number; parts: number[] } {
  const [a, b, c] = nums as [number, number, number?];
  const [o1, o2] = ops as [Sign, Sign?];
  if (c === undefined || o2 === undefined) return { value: apply(a, o1, b), parts: [] };
  if (isProduct(o2) && !isProduct(o1)) {
    const right = apply(b, o2, c);
    return { value: apply(a, o1, right), parts: [right] };
  }
  const left = apply(a, o1, b);
  return { value: apply(left, o2, c), parts: [left] };
}

const leftToRight = (nums: readonly number[], ops: readonly Sign[]): number =>
  ops.reduce((v, op, i) => apply(v, op, nums[i + 1] as number), nums[0] as number);

const allCombos = (blanks: number): Sign[][] =>
  blanks === 1 ? SIGNS.map((s) => [s]) : SIGNS.flatMap((s) => SIGNS.map((t) => [s, t]));

const near = (x: number, y: number): boolean => Math.abs(x - y) < 1e-9;
const whole = (v: number): boolean => Number.isInteger(v) && v >= 0 && v <= MAX_NUMBER;

function signStep(prompt: string, correct: Sign, tagOf: (s: Sign) => Misconception): ReasoningStep {
  return {
    kind: 'choice',
    prompt: ref(prompt),
    options: SIGNS.map((s, i) =>
      s === correct
        ? { id: `o${i}`, label: ref('expr', { text: s }), correct: true }
        : { id: `o${i}`, label: ref('expr', { text: s }), correct: false, misconception: tagOf(s) },
    ),
  };
}

function operands(rng: Rng, tier: SkillTier, op: Sign): [number, number] {
  const b = tier === 1 ? randInt(rng, 2, 5) : randInt(rng, 2, 9);
  const top = tier === 1 ? 20 : MAX_NUMBER;
  if (op === ':') return [b * randInt(rng, 2, Math.floor(top / b)), b];
  if (op === '−') return [randInt(rng, b + 1, top), b];
  if (op === '×') return [randInt(rng, 2, Math.min(tier === 1 ? 10 : 50, Math.floor(top / b))), b];
  return [randInt(rng, 2, top - b), b];
}

/** Story key per sign: the story says what happened, the sign must match it. */
const SINGLE_STORY_KEY: Record<Sign, string> = {
  '+': 'chooseSignStoryAdd',
  '−': 'chooseSignStorySub',
  '×': 'chooseSignStoryMul',
  ':': 'chooseSignStoryDiv',
};

/** One-line story for a single blank; `text` rides along for the explainer. */
function singleStoryRef(rng: Rng, op: Sign, a: number, b: number, c: number): PromptRef {
  const text = `${a} ? ${b} = ${c}`;
  // R321: the ×/: stories pack the noun into a box, so they draw from
  // BOX_NOUNS (no flowers or books in a box); +/− stories keep GROUP_NOUNS.
  const item = pick(rng, op === '×' || op === ':' ? BOX_NOUNS : GROUP_NOUNS);
  const base = { a, b, c, item, text };
  if (op === '+' || op === '−') {
    const [who1, who2] = pickNames(rng);
    return ref(SINGLE_STORY_KEY[op], { ...base, who1, who2 });
  }
  return ref(SINGLE_STORY_KEY[op], base);
}

// R322 N1: the sign is drawn ONCE before the retry loop. Before, a rejected
// +/− story redrew the sign too, so ×/: survived more often (74% at tier 2
// instead of ~50%). Fallback triples are valid for their sign (exactly one
// sign gives the answer).
const SINGLE_FALLBACK: Record<Sign, [number, number, number]> = {
  '+': [6, 3, 9],
  '−': [9, 3, 6],
  '×': [6, 3, 18],
  ':': [12, 3, 4],
};

function singleBlank(rng: Rng, tier: SkillTier, story: boolean) {
  const op = pick(rng, SIGNS);
  for (let t = 0; t < 500; t++) {
    const [a, b] = operands(rng, tier, op);
    const c = apply(a, op, b);
    if (!whole(c) || (tier === 1 && c > 50)) continue;
    // R321 NB3 + R322 B3: a named child does not own more than ~40 of one
    // thing, so a single-blank +/− story keeps both the stash and the result
    // at or below 40 at tiers 2–3 (the bare form keeps the full range).
    // R322 (d): a story never ends with "còn lại 0".
    if (story && (op === '+' || op === '−') && (a > 40 || c > 40)) continue;
    if (story && c < 1) continue;
    // R322 N2: a sharing that gives 1 per box ("6 viên bi vào 6 hộp, mỗi hộp
    // 1 viên") reads as degenerate — redraw until each box gets at least 2.
    if (story && op === ':' && c < 2) continue;
    // R322 N7: a tier-2 ×/: story has no owner and can run to 50 boxes —
    // cap the box count at 20 for the story form.
    if (story && tier === 2 && op === '×' && a > 20) continue;
    if (story && tier === 2 && op === ':' && c > 20) continue;
    if (allCombos(1).filter(([s]) => near(apply(a, s as Sign, b), c)).length !== 1) continue;
    const storyRef = story
      ? singleStoryRef(rng, op, a, b, c)
      : ref('chooseSign', { text: `${a} ? ${b} = ${c}` });
    return reasoningItem(ID, tier, storyRef, [signStep('askSign', op, () => 'sign-mismatch')]);
  }
  // Unreachable in practice (500 tries); a valid item for the drawn sign.
  const [fa, fb, fc] = SINGLE_FALLBACK[op];
  const storyRef = story
    ? singleStoryRef(rng, op, fa, fb, fc)
    : ref('chooseSign', { text: `${fa} ? ${fb} = ${fc}` });
  return reasoningItem(ID, tier, storyRef, [signStep('askSign', op, () => 'sign-mismatch')]);
}

/** Story key for two blanks: the name follows the BLANK order (left to right as
 * written), so the story can always tell the first blank's event first. R319:
 * the old group-first names made the story tell the second blank's event first
 * in 21% of tier-3 stories, and the same key served two shapes with different
 * roles for x and z. (x, y, r) is still the first-computed group. */
const OP_NAME: Record<Sign, 'Add' | 'Sub' | 'Mul' | 'Div'> = {
  '+': 'Add',
  '−': 'Sub',
  '×': 'Mul',
  ':': 'Div',
};

function twoBlanks(rng: Rng, tier: SkillTier, story: boolean) {
  let nums = [4, 5, 3];
  let ops: Sign[] = ['+', '×'];
  let target = 19;
  // R322: the two signs are drawn ONCE before the retry loop (same reason as
  // N1 in singleBlank — a rejected draw must not redraw the signs, or the 16
  // sign pairs drift and the rarest pair starves).
  const tryOps = [pick(rng, SIGNS), pick(rng, SIGNS)] as [Sign, Sign];
  for (let t = 0; t < 1000; t++) {
    const tryNums = [randInt(rng, 2, 20), randInt(rng, 2, 9), randInt(rng, 2, 9)];
    const { value, parts } = evaluate(tryNums, tryOps);
    if (!whole(value) || !parts.every(whole)) continue;
    // R321 NB1: in a SubDiv story the child packs {n1} of their {n0} items
    // into boxes and gives one box away, so the packed amount must not exceed
    // what they have — otherwise the story divides more than the child owns.
    if (tryOps[0] === '−' && tryOps[1] === ':' && (tryNums[1] as number) > (tryNums[0] as number))
      continue;
    // R322 B3: a tier-3 child does not own more than ~40 of one thing, so a
    // story keeps the intermediate amount and the answer at or below 40
    // (the bare form keeps the full range). R322 (d): a story never ends
    // with "còn lại 0".
    if (story && ((parts[0] as number) > 40 || value > 40)) continue;
    if (story && value < 1) continue;
    // R323 nit: a two-blank Mul story opens with "{who} has {x} boxes" where
    // x is the first operand (up to 20); a child does not pack 20 boxes.
    if (story && tryOps[0] === '×' && (tryNums[0] as number) > 10) continue;
    // R322 N2: every sharing in a story gives at least 2 per friend/box.
    // A division result is the intermediate amount when the division is the
    // first blank or computes first, otherwise the answer.
    const divResults: number[] = [];
    if (tryOps[0] === ':') divResults.push(parts[0] as number);
    if (tryOps[1] === ':') divResults.push(isProduct(tryOps[0]) ? value : (parts[0] as number));
    if (story && divResults.some((d) => d < 2)) continue;
    if (allCombos(2).filter((c) => near(evaluate(tryNums, c).value, value)).length !== 1) continue;
    [nums, ops, target] = [tryNums, tryOps, value];
    break;
  }
  const ltrAt = (k: number, s: Sign): boolean =>
    SIGNS.some((o) => near(leftToRight(nums, k === 0 ? [s, o] : [o, s]), target));
  const tag =
    (k: number) =>
    (s: Sign): Misconception =>
      ltrAt(k, s) ? 'left-to-right' : 'sign-mismatch';
  const text = `${nums[0]} ? ${nums[1]} ? ${nums[2]} = ${target}`;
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
      // R321: every two-blank story packs the noun into boxes at some point,
      // so the noun always comes from BOX_NOUNS (no flowers or books).
      item: pick(rng, BOX_NOUNS),
      text,
    }),
    [
      signStep('askSignFirst', ops[0] as Sign, tag(0)),
      signStep('askSignSecond', ops[1] as Sign, tag(1)),
    ],
  );
}

export const exprChooseSign: ReasoningGenerator = (rng, tier) => {
  const story = pickForm(rng, tier, SIGN_FORMS) === 'story';
  return tier === 3 ? twoBlanks(rng, tier, story) : singleBlank(rng, tier, story);
};
