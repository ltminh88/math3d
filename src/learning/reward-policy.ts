// Which answers pay coins and XP, per child. 'praise-only' keeps the praise line, the fireworks
// and the star sticker but pays nothing; the learning record (Leitner box, stage stars, miss
// tiers) is the same either way. Read through questionReward (scoring.ts), never by a caller.
import type { EnglishItemKind } from '../english/english-types';
import type { LearnerKind } from '../store/save-schema';

export type RewardPolicy = 'full' | 'praise-only';

const PRAISE_ONLY_KINDS: Readonly<Record<LearnerKind, ReadonlySet<EnglishItemKind>>> = {
  grade3: new Set<EnglishItemKind>(['letter-pick', 'trace-letter']),
  grade1: new Set<EnglishItemKind>(),
};

/** `itemKind` is the English item's kind; undefined for every non-English question. */
export function rewardPolicyFor(
  learner: LearnerKind,
  itemKind: EnglishItemKind | undefined,
): RewardPolicy {
  return itemKind !== undefined && PRAISE_ONLY_KINDS[learner].has(itemKind)
    ? 'praise-only'
    : 'full';
}
