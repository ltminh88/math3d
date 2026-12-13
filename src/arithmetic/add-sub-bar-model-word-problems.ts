// Bar-model word problems (boost, Phase 1A): three steps — choose the unknown bar,
// choose + or −, then the number pad. Two shapes: unknown part (a + ? = total,
// so the operation is −) and unknown total (a + b = ?, so the operation is +).
// Numbers stay under 1 000, so the story uses the shared owner table: a named
// child holds at most 40 things, above that a collective owns the bars — and a
// bar model always gets more, so only owners that buy or get goods in may own
// it, each with its own verb ("mua thêm" / "nhập thêm").
import { pick, type Rng, shuffle } from '../learning/seeded-rng';
import { childCap } from '../reasoning/child-noun-caps';
import {
  expressionChoiceStep,
  NO_ANIMAL_NOUNS,
  pickName,
} from '../reasoning/reasoning-distractors';
import type {
  ChoiceOption,
  PromptRef,
  ReasoningGenerator,
  ReasoningStep,
} from '../reasoning/reasoning-types';
import { ladderOfSkillTier, pickLadderPair } from './add-sub-pair-pickers';
import {
  childNoun,
  drawOwned,
  type OwnerContext,
  ownerNoun,
  pickOwner,
  type StorySpan,
} from './add-sub-story-contexts';
import { arithmeticItem, numberStep, ref } from './arithmetic-distractors';

const barOptions = (
  rng: Rng,
  bars: readonly { label: PromptRef; correct: boolean }[],
): ReasoningStep => {
  const options: ChoiceOption[] = shuffle(
    rng,
    bars.map((b, i) => ({ id: `o${i}`, label: b.label, correct: b.correct })),
  );
  return { kind: 'choice', prompt: ref('askUnknownBar'), options };
};

/** The owner for a bar model of this span. The name and the noun are drawn
 *  before the shape branch (the fallback test scripts its RNG on that order),
 *  so they arrive as the fallback: a named child keeps them when the largest
 *  number is at most 40 and within what a child holds of that noun, and a
 *  collective re-picks both once the pair is known. */
function barOwner(
  rng: Rng,
  span: StorySpan,
  name: string,
  item: string,
): { ctx: OwnerContext | null; owner: { name: string; nameMid: string; item: string } } {
  const ctx = pickOwner(rng, span, 'buys');
  if (ctx === null) {
    const held = childCap(item) >= span.max ? item : childNoun(rng, span.max);
    return { ctx, owner: { name, nameMid: name, item: held } };
  }
  return {
    ctx,
    owner: { name: ctx.name, nameMid: ctx.nameMid, item: ownerNoun(rng, ctx, span.max) },
  };
}

export const barModelWp: ReasoningGenerator = (rng, tier) => {
  const ladder = ladderOfSkillTier(rng, tier);
  // Name and noun first: the fallback test scripts its RNG on the name,
  // noun, branch order. They are provisional — the owner follows the
  // largest number in the pair, so a collective re-picks them below.
  const name = pickName(rng);
  const item = pick(rng, NO_ANIMAL_NOUNS);
  if (rng() < 0.5) {
    // Unknown part: {name} has {a}, ends with {total} — find the part. The
    // unknown part must be positive: total === a would mean buying 0 (R103.3).
    const drawPart = (): StorySpan => {
      let total = 0;
      let a = 0;
      for (let t = 0; t < 20; t++) {
        [total, a] = pickLadderPair(rng, '−', ladder);
        if (total > a) break;
      }
      if (total <= a) {
        // Fallback: the loop can exhaust with total === a, which would
        // make the unknown part 0. A total of 100 or more belongs to a
        // collective, which never gets fewer than 10 more, so force 10,
        // staying ≤ 1 000.
        a = Math.min(a, 990);
        total = a + 10;
      }
      return { max: total, holding: a, moved: total - a };
    };
    const span = drawOwned(drawPart, (drawn) => drawn, 'buys');
    const { max: total, holding: a } = span;
    const unknown = total - a;
    const { ctx, owner } = barOwner(rng, span, name, item);
    return arithmeticItem(
      'add-sub-bar-model-wp',
      tier,
      ref(ctx?.barPart ?? 'barModelPart', { ...owner, a, total }),
      [
        barOptions(rng, [
          { label: ref('barPartHave', { name: owner.nameMid }), correct: false },
          { label: ref(ctx?.barAdded ?? 'barPartAdded'), correct: true },
          { label: ref('barBoth'), correct: false },
        ]),
        expressionChoiceStep(rng, ref('askBarOpPart'), '−', [
          { value: '+', misconception: 'wrong-inverse' },
        ]),
        numberStep(ref('askUnknownPart'), unknown),
      ],
    );
  }
  // Unknown total: {name} has {a}, buys {b} more — find the total. The two
  // parts must differ (R103.3): with a === b the two known bars would be
  // indistinguishable.
  const drawTotal = (): [number, number] => {
    let a = 0;
    let b = 0;
    for (let t = 0; t < 20; t++) {
      [a, b] = pickLadderPair(rng, '+', ladder);
      if (a !== b) break;
    }
    if (a === b) {
      // Fallback: the loop can exhaust with a === b, which would make
      // the two known bars indistinguishable. Force the parts apart, staying
      // inside the 1 000 range.
      b = a + 1;
      if (a + b > 1000) b = a - 1;
    }
    return [a, b];
  };
  const has = ([a, b]: [number, number]): StorySpan => ({ max: a + b, holding: a, moved: b });
  const [a, b] = drawOwned(drawTotal, has, 'buys');
  const { ctx, owner } = barOwner(rng, has([a, b]), name, item);
  return arithmeticItem(
    'add-sub-bar-model-wp',
    tier,
    ref(ctx?.barTotal ?? 'barModelTotal', { name: owner.name, item: owner.item, a, b }),
    [
      barOptions(rng, [
        { label: ref('barPartHave', { name: owner.nameMid }), correct: false },
        { label: ref(ctx?.barAdded ?? 'barPartAdded'), correct: false },
        { label: ref('barBoth'), correct: true },
      ]),
      expressionChoiceStep(rng, ref('askBarOpTotal'), '+', [
        { value: '−', misconception: 'wrong-inverse' },
      ]),
      numberStep(ref('askTotal', { name: owner.nameMid, item: owner.item }), a + b),
    ],
  );
};
