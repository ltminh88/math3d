import type { EnglishBookId, EnglishItemKind, EnglishSkillId } from '../../english/english-types';
import { LOOK_SKILL_IDS, LOOK_WB_OWN_SKILL_IDS } from '../../english/look-skill-ids';
import { skillKey } from '../../learning/fact-key';
import { rewardPolicyFor } from '../../learning/reward-policy';
import type { QuestionOutcome } from '../../learning/session-recorder';
import type { LearnerKind } from '../../store/save-schema';

/**
 * The daily item knows only its skill: the book is the one whose id list holds it. The workbook
 * also lists every LOOK skill, so its own ids are checked first and the shared ones stay LOOK.
 */
export function englishBookOfSkill(skillId: EnglishSkillId): EnglishBookId {
  if (LOOK_WB_OWN_SKILL_IDS.includes(skillId)) return 'look-wb';
  if (LOOK_SKILL_IDS.includes(skillId)) return 'look';
  return 'cec';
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
  /** Fingerprint of the shown item: the recorder keeps it in the skill's `seen`. */
  readonly seenFingerprint?: number;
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
    ...(a.seenFingerprint === undefined ? {} : { seenFingerprint: a.seenFingerprint }),
    rewardPolicy: rewardPolicyFor(a.learner, a.kind, englishBookOfSkill(a.skillId)),
  };
}
