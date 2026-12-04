import type { EnglishBookId, EnglishItemKind, EnglishSkillId } from '../../english/english-types';
import { skillKey } from '../../learning/fact-key';
import { rewardPolicyFor } from '../../learning/reward-policy';
import type { QuestionOutcome } from '../../learning/session-recorder';
import type { LearnerKind } from '../../store/save-schema';

/** The daily item knows only its skill: Look skill ids start with `en-look-`, the rest are CEC. */
export function englishBookOfSkill(skillId: EnglishSkillId): EnglishBookId {
  return skillId.startsWith('en-look-') ? 'look' : 'cec';
}

export interface EnglishDailyAnswer {
  readonly skillId: EnglishSkillId;
  readonly kind: EnglishItemKind;
  readonly learner: LearnerKind;
  readonly ms: number;
  readonly correct: boolean;
  readonly firstTry: boolean;
  readonly usedHint: boolean;
  readonly wrongAnswers: number[];
  readonly missCount: number;
}

/** The outcome an English daily item records: E coins, stamped with the child's reward policy. */
export function englishDailyOutcome(a: EnglishDailyAnswer): QuestionOutcome {
  return {
    factKey: skillKey(a.skillId),
    ms: a.ms,
    correct: a.correct,
    firstTry: a.firstTry,
    usedHint: a.usedHint,
    wrongAnswers: a.wrongAnswers,
    missCount: a.missCount,
    coinKind: 'E',
    rewardPolicy: rewardPolicyFor(a.learner, a.kind, englishBookOfSkill(a.skillId)),
  };
}
