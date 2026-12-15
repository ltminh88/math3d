// The single-blank form of expr-choose-sign (T1–T2): `a ? b = c`, bare or a
// one-line story.
import { pick, type Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { nounsWithinCap } from './child-noun-caps';
import { BOX_NOUNS, GROUP_NOUNS } from './div-rem-contexts';
import {
  allCombos,
  apply,
  ID,
  near,
  operands,
  SIGNS,
  type Sign,
  signStep,
  whole,
} from './expr-choose-sign-helpers';
import { pickNames, reasoningItem, ref } from './reasoning-distractors';
import type { PromptRef } from './reasoning-types';

/** Story key per sign: the story says what happened, the sign must match it. */
const SINGLE_STORY_KEY: Record<Sign, string> = {
  '+': 'chooseSignStoryAdd',
  '−': 'chooseSignStorySub',
  '×': 'chooseSignStoryMul',
  ':': 'chooseSignStoryDiv',
};

/** One-line story for a single blank; `text` rides along for the explainer. */
function singleStoryRef(rng: Rng, op: Sign, a: number, b: number, c: number): PromptRef {
  // The story packs a boxes of b each, so the calculation reads b ? a:
  // the amount taken before the number of times it is taken.
  const text = op === '×' ? `${b} ? ${a} = ${c}` : `${a} ? ${b} = ${c}`;
  // The ×/: stories pack the noun into a box, so they draw from
  // BOX_NOUNS (no flowers, books or balls in a box); +/− stories keep GROUP_NOUNS.
  // A +/− story is one child's: the noun is one a child holds the bigger number of.
  const item = pick(
    rng,
    op === '×' || op === ':' ? BOX_NOUNS : nounsWithinCap(GROUP_NOUNS, Math.max(a, c)),
  );
  const base = { a, b, c, item, text };
  if (op === '+' || op === '−') {
    const [who1, who2] = pickNames(rng);
    return ref(SINGLE_STORY_KEY[op], { ...base, who1, who2 });
  }
  return ref(SINGLE_STORY_KEY[op], base);
}

// The sign is drawn ONCE before the retry loop. Before, a rejected
// +/− story redrew the sign too, so ×/: survived more often (74% at tier 2
// instead of ~50%). Fallback triples are valid for their sign (exactly one
// sign gives the answer).
const SINGLE_FALLBACK: Record<Sign, [number, number, number]> = {
  '+': [6, 3, 9],
  '−': [9, 3, 6],
  '×': [6, 3, 18],
  ':': [12, 3, 4],
};

export function singleBlank(rng: Rng, tier: SkillTier, story: boolean) {
  const op = pick(rng, SIGNS);
  for (let t = 0; t < 500; t++) {
    const [a, b] = operands(rng, tier, op);
    const c = apply(a, op, b);
    if (!whole(c) || (tier === 1 && c > 50)) continue;
    // A named child does not own more than ~40 of one thing, so a
    // single-blank +/− story keeps both the stash and the result at or below
    // 40 at tiers 2–3 (the bare form keeps the full range). A story never
    // ends with "còn lại 0".
    if (story && (op === '+' || op === '−') && (a > 40 || c > 40)) continue;
    if (story && c < 1) continue;
    // A sharing that gives 1 per box ("6 viên bi vào 6 hộp, mỗi hộp
    // 1 viên") reads as degenerate — redraw until each box gets at least 2.
    if (story && op === ':' && c < 2) continue;
    // A tier-2 ×/: story has no owner and can run to 50 boxes —
    // cap the box count at 20 for the story form.
    if (story && tier === 2 && op === '×' && a > 20) continue;
    if (story && tier === 2 && op === ':' && c > 20) continue;
    const shown: [number, number] = story && op === '×' ? [b, a] : [a, b];
    if (allCombos(1).filter(([s]) => near(apply(shown[0], s as Sign, shown[1]), c)).length !== 1)
      continue;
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
