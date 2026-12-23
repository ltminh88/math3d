// Division with remainder in context (KNTT T1 B25: số dư bé hơn số chia). Every item has a
// remainder > 0 and total <= 100.
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { WP_DIV_REM_FLOOR } from './div-rem-contexts';
import {
  numberChoiceStep,
  numberStep,
  optionsFrom,
  reasoningItem,
  ref,
} from './reasoning-distractors';
import { MAX_NUMBER, REMAINDER_DIVISORS } from './reasoning-ranges';
import type { PromptRef, ReasoningGenerator, ReasoningStep } from './reasoning-types';

interface Split {
  total: number;
  per: number;
  q: number;
  r: number;
}

interface SplitLimits {
  readonly minTotal?: number;
  readonly minPer?: number;
  readonly maxParts?: number;
}

function split(rng: Rng, tier: SkillTier, limits: SplitLimits = {}): Split {
  const { minTotal = 0, minPer = 2, maxParts = MAX_NUMBER } = limits;
  const per = pick(
    rng,
    REMAINDER_DIVISORS[tier].filter((n) => n >= minPer),
  );
  const maxTotal = tier === 1 ? 30 : MAX_NUMBER;
  const r = randInt(rng, 1, per - 1);
  const q = randInt(
    rng,
    Math.max(tier === 3 ? 3 : 1, Math.ceil((minTotal - r) / per)),
    Math.max(tier === 3 ? 3 : 1, Math.min(maxParts, Math.floor((maxTotal - r) / per))),
  );
  return { total: q * per + r, per, q, r };
}

/** A class trip by car: no car seats two or three, and nobody orders 34 of them. */
const TRIP_BY_CAR: SplitLimits = { minPer: 4, maxParts: 11 };

interface FloorAsk {
  readonly q: string;
  readonly left: string;
  readonly leftCheck: string;
  readonly qr: string;
}

/** Ask prompts per div-rem-floor context: the box wording stays, groups ask about
 * groups, rope asks about pieces and metres. */
const FLOOR_ASK: Readonly<Record<string, FloorAsk>> = {
  divRemFloor: { q: 'askBoxes', left: 'askLeft', leftCheck: 'askLeftCheck', qr: 'qr' },
  divRemFloorGroups: { q: 'askGroups', left: 'askLeft', leftCheck: 'askLeftCheck', qr: 'qrGroups' },
  divRemFloorRope: {
    q: 'askPieces',
    left: 'askLeftMetres',
    leftCheck: 'askLeftCheckMetres',
    qr: 'qrRope',
  },
};

/** "Xếp được nhiều nhất mấy hộp, còn thừa mấy cái?": q and r. M1 draws the context
 * first (boxes / groups / rope); the maths and the step shapes stay the same. */
export const divRemFloor: ReasoningGenerator = (rng, tier) => {
  const ctx = pick(rng, WP_DIV_REM_FLOOR);
  const item = pick(rng, ctx.nouns);
  // At least 20 m of rope, so even 9 m pieces cut it into two or more.
  const rope = ctx.key === 'divRemFloorRope';
  const s = split(rng, tier, { minTotal: rope ? 20 : 0 });
  const ask = FLOOR_ASK[ctx.key] as FloorAsk;
  const story = ref(
    ctx.key,
    rope ? { total: s.total, per: s.per } : { total: s.total, per: s.per, item },
  );
  const askQ = numberStep(ref(ask.q), s.q);
  const askR =
    tier === 3
      ? numberStep(ref(ask.leftCheck, rope ? { per: s.per } : { per: s.per, item }), s.r)
      : numberStep(ref(ask.left, rope ? undefined : { item }), s.r);
  let steps: ReasoningStep[];
  if (tier === 2) {
    const candidates = [
      { value: { q: s.q - 1, r: s.r + s.per }, misconception: 'remainder-too-big' as const },
      { value: { q: s.q + 1, r: s.r }, misconception: 'near-miss' as const },
      { value: { q: s.q, r: s.per - s.r }, misconception: 'wrong-step' as const },
      { value: { q: s.r, r: s.q }, misconception: 'near-miss' as const },
    ].filter((c) => c.value.q >= 0 && c.value.r <= MAX_NUMBER);
    const options = optionsFrom(
      rng,
      { q: s.q, r: s.r },
      candidates,
      ({ q, r }): PromptRef => ({ key: ask.qr, params: { q, r } }),
    );
    steps = [{ kind: 'choice', prompt: ref('pickBoxesLeft'), options }];
  } else {
    // Tier 3 adds the check "số dư phải bé hơn số chia" as a prompt on the remainder step.
    steps = [askQ, askR];
  }
  return reasoningItem('div-rem-floor', tier, story, steps, [s.q * s.per, s.r]);
};

/** "Cần ít nhất mấy xe?": the remainder needs one more (the trap is rounding down). */
export const divRemCeil: ReasoningGenerator = (rng, tier) => {
  const s = split(rng, tier, TRIP_BY_CAR);
  // Phase 02: three trips for the same ceil (trip, camping, cinema).
  const storyKey = pick(rng, ['divRemCeil', 'divRemCeilCamp', 'divRemCeilCinema'] as const);
  const story = ref(storyKey, { total: s.total, per: s.per });
  const need = ref('askNeed');
  const steps: ReasoningStep[] =
    tier === 1
      ? [numberStep(ref('askFull', { per: s.per }), s.q), numberStep(need, s.q + 1)]
      : tier === 2
        ? [numberStep(need, s.q + 1)]
        : [
            numberChoiceStep(rng, need, s.q + 1, [
              { value: s.q, misconception: 'round-down-trap' },
              { value: s.r, misconception: 'one-step-only' },
              { value: s.q + 2, misconception: 'near-miss' },
            ]),
          ];
  return reasoningItem('div-rem-ceil', tier, story, steps, [s.q, s.q + 1]);
};
