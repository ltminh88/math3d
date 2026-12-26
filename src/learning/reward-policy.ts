// Which answers pay coins and XP, per child. 'praise-only' keeps the praise line, the fireworks
// and the star sticker but pays nothing; 'half' pays half of the tiered reward (floored). The
// learning record (Leitner box, stage stars, miss tiers) is the same either way. A question's
// reward goes through questionReward (scoring.ts); the first-clear bonus goes through payUnder
// with the run's bonus policy (runBonusOf).
import type { EnglishBookId, EnglishItemKind } from '../english/english-types';
import type { LearnerKind } from '../store/save-schema';

export type RewardPolicy = 'full' | 'half' | 'praise-only';

interface LearnerRewardRules {
  /** Wins over `byBook`: these kinds pay this policy in every book. */
  readonly byKind: Readonly<Partial<Record<EnglishItemKind, RewardPolicy>>>;
  readonly byBook: Readonly<Partial<Record<EnglishBookId, RewardPolicy>>>;
}

const REWARD_RULES: Readonly<Record<LearnerKind, LearnerRewardRules>> = {
  grade3: {
    byKind: { 'letter-pick': 'praise-only', 'trace-letter': 'praise-only' },
    byBook: { cec: 'half' },
  },
  grade1: { byKind: {}, byBook: {} },
};

/** `itemKind` and `book` are the English item's; undefined for every non-English question. */
export function rewardPolicyFor(
  learner: LearnerKind,
  itemKind: EnglishItemKind | undefined,
  book: EnglishBookId | undefined,
): RewardPolicy {
  if (itemKind === undefined) return 'full';
  const rules = REWARD_RULES[learner];
  // A lent case-pair (CEC and LOOK) is a letter exercise like letter-pick; the
  // workbook's own case-pair (look-wb) keeps its book policy.
  if (itemKind === 'case-pair' && (book === 'cec' || book === 'look')) {
    return rules.byKind['letter-pick'] ?? (book && rules.byBook[book]) ?? 'full';
  }
  return rules.byKind[itemKind] ?? (book && rules.byBook[book]) ?? 'full';
}

export interface PaidReward {
  readonly xp: number;
  readonly coins: number;
  readonly eCoins?: number;
}

/** Scales a reward by a policy: nothing, half floored, or as is. */
export function payUnder<T extends PaidReward>(policy: RewardPolicy | undefined, reward: T): T {
  if (policy !== 'praise-only' && policy !== 'half') return reward;
  const scale = (n: number) => (policy === 'half' ? Math.floor(n / 2) : 0);
  return {
    ...reward,
    xp: scale(reward.xp),
    coins: scale(reward.coins),
    ...(reward.eCoins === undefined ? {} : { eCoins: scale(reward.eCoins) }),
  };
}

/**
 * The first-clear bonus policy of a run from its recorded policies: praise-only when no question
 * paid, half when every paying question paid half, full otherwise (and for an empty run).
 */
export function runBonusOf(policies: readonly (RewardPolicy | undefined)[]): RewardPolicy {
  if (policies.length === 0) return 'full';
  const paying = policies.filter((p) => p !== 'praise-only');
  if (paying.length === 0) return 'praise-only';
  return paying.every((p) => p === 'half') ? 'half' : 'full';
}
