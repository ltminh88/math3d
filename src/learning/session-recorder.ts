import { countingMs } from '../grade1/counting-time';
import { sumAsked } from '../grade1/grade1-item';
import { itemFingerprint } from '../practice/item-fingerprint';
import { playableSteps } from '../reasoning/reasoning-step-answers';
import type { Misconception, ReasoningItem } from '../reasoning/reasoning-types';
import { rememberSum } from './asked-sums';
import type { FactKey } from './fact-key';
import { localStateOf } from './fact-local-state';
import type { DeltaFact, FactLocalState, FactStat, SessionDelta } from './learning-types';
import { applyAttempt, LEITNER, newFactStat } from './leitner-box';
import { rememberSeen } from './recent-items';
import { type RewardPolicy, runBonusOf } from './reward-policy';
import { levelOfRun, questionReward, starsFor } from './scoring';
import { vietReadingMs } from './viet1-reading-time';

/** One wrong pick inside a question, in the order given. A number wrong carries
 * its value (kept in the error bank). */
export interface WrongAttempt {
  readonly wrongAnswer?: number;
}

export interface QuestionOutcome {
  factKey: FactKey;
  /** Total time spent on the question. */
  ms: number;
  /** Final result (false: revealed / out of attempts). */
  correct: boolean;
  /** No wrong answer before the final one. */
  firstTry: boolean;
  usedHint: boolean;
  /** Wrong answers given, in order. */
  wrongAnswers: readonly number[];
  /** True number of wrong answers in the round, every type (R289) — the
   * reward tier reads this, never `wrongAnswers` (choice/match/order wrongs
   * never land there). Tier-only: it never feeds `wrongAttempts`, the error
   * bank or the Leitner box, so bug-bank picks (R79/R90) still add no
   * attempt and move no box. When absent, the tier falls back to
   * `wrongAnswers.length` / `wrongCount` / `firstTry`. */
  missCount?: number;
  /** Wrong attempts in the order given (boost Phase 0). When absent, the
   * recorder derives them from `wrongAnswers` (number wrongs only), so older
   * callers keep working. */
  wrongAttempts?: readonly WrongAttempt[];
  /** The question's bugs (boost Phase 0, R79): they go only into the bug bank
   * — they never add an attempt or move the box. */
  bugs?: readonly Misconception[];
  /** The item as shown (anti-repeat Phase 2): its fingerprint is recorded into
   * `seen` — recording seen is not an attempt, so it touches nothing else.
   * Its step count also scales the box/fluent thresholds (R213). */
  item?: ReasoningItem;
  /** The fingerprint of the shown form of a table fact (R188): recorded into
   * `seen` the same way, so a replayed fact shows a different form. */
  seenFingerprint?: number;
  /** Which wallet this question's coins go to (S5): 'E' for English items, default 'T' (math). */
  coinKind?: 'E';
  /** Absent = 'full'. 'praise-only' pays no XP or coins; the box and stars move as usual. */
  rewardPolicy?: RewardPolicy;
}

export interface SessionResult {
  delta: SessionDelta;
  /** Device-only per-fact state to persist next to the delta. */
  local: Record<FactKey, FactLocalState>;
  /** Absent = full. The first-clear bonus scales by this (runBonusOf over the recorded policies). */
  bonusPolicy?: Exclude<RewardPolicy, 'full'>;
}

export interface RecorderOptions {
  profileId: string;
  levelId: string;
  sessionNo: number;
  getStat: (key: FactKey) => FactStat | undefined;
  now: () => number;
  newId: () => string;
  /** Stage of this run (1-based, from the host): stages 2+ record their stars in `stageStars`. */
  stage?: number;
  /** Default wallet for this run's coins (S5): 'E' for the English islands; a per-outcome
   * `coinKind` wins over it (the daily run mixes math and English in one recorder). */
  coinKind?: 'E';
}

export interface SessionRecorder {
  recordQuestion(outcome: QuestionOutcome): void;
  /** What the run writes if it ends now. It may be asked midway: the run keeps one id. */
  finish(completed?: boolean): SessionResult;
}

export function createSessionRecorder(opts: RecorderOptions): SessionRecorder {
  const batchId = opts.newId();
  const working = new Map<FactKey, FactStat>();
  const facts: Record<FactKey, DeltaFact> = {};
  let xp = 0;
  let coins = 0;
  let eCoins = 0;
  let total = 0;
  let firstTryClean = 0;
  let hintsUsed = 0;
  const policies: (RewardPolicy | undefined)[] = [];

  return {
    recordQuestion(o) {
      let stat = working.get(o.factKey) ?? opts.getStat(o.factKey) ?? newFactStat();
      const boxBefore = stat.box;
      // A revealed question counts as (at least) one wrong attempt.
      const derived: readonly WrongAttempt[] =
        o.wrongAttempts ?? o.wrongAnswers.map((wrongAnswer) => ({ wrongAnswer }));
      const wrongs: readonly WrongAttempt[] = !o.correct && derived.length === 0 ? [{}] : derived;
      const attempts = wrongs.length + (o.correct ? 1 : 0);
      const perAttemptMs = o.ms / attempts;
      // The box/fluent thresholds scale by the item's step count (R213) and grow by
      // the time its things take to count. Outcomes without an item (quiz questions,
      // table facts) stay at 1 step, so their 8 s / 3 s thresholds do not change.
      const steps = o.item ? Math.max(1, playableSteps(o.item).length) : 1;
      const at = opts.now();
      const entry = facts[o.factKey] ?? { a: 0, c: 0, ms: 0, box: stat.box, seenAt: at };

      const step = (correct: boolean, wrong?: WrongAttempt): void => {
        const before = stat;
        stat = applyAttempt(stat, {
          correct,
          firstTry: o.firstTry,
          usedHint: o.usedHint,
          ms: perAttemptMs,
          steps,
          countingMs: o.item && countingMs(o.item) + vietReadingMs(o.item),
          wrongAnswer: wrong?.wrongAnswer,
          sessionNo: opts.sessionNo,
          at,
        });
        entry.a += 1;
        entry.c += correct ? 1 : 0;
        entry.ms += stat.totalMs - before.totalMs;
      };
      for (const w of wrongs) step(false, w);
      if (o.correct) step(true);
      // Every attempt is counted, but the box moves once per question: any miss is one step down.
      if (wrongs.length > 0) stat = { ...stat, box: Math.max(LEITNER.minBox, boxBefore - 1) };
      // The question's bugs go only into the bug bank (R79): they never add an
      // attempt or move the box. `recent` shifts once per question here, not
      // per attempt — a choice miss with no numeric wrong still counts as a 0
      // bit (a per-attempt shift would skip it).
      if (o.bugs && o.bugs.length > 0) {
        const fresh = [...new Set(o.bugs)];
        stat = { ...stat, bugs: [...(stat.bugs ?? []), ...fresh].slice(-LEITNER.bugsKept) };
      }
      const mask = (1 << LEITNER.recentKept) - 1;
      stat = {
        ...stat,
        recent: (((stat.recent ?? 0) << 1) | (o.correct && o.firstTry ? 1 : 0)) & mask,
        // One recorded try per question, capped like the mask: the count is the
        // denominator for `recent` (R133) — `attempts` also counts retries and
        // seeded/imported attempts the mask never saw.
        recentCount: Math.min((stat.recentCount ?? 0) + 1, LEITNER.recentKept),
      };
      // Recording "seen" is not an attempt: it runs after the attempt/bug
      // logic for every outcome and touches nothing else (R79 unchanged).
      if (o.item !== undefined) {
        stat = rememberSeen(stat, itemFingerprint(o.item), o.factKey);
        stat = rememberSum(stat, sumAsked(o.item), o);
      }
      if (o.seenFingerprint !== undefined) stat = rememberSeen(stat, o.seenFingerprint, o.factKey);

      entry.box = stat.box;
      entry.seenAt = at;
      facts[o.factKey] = entry;
      working.set(o.factKey, stat);

      const reward = questionReward(o);
      xp += reward.xp;
      if ((o.coinKind ?? opts.coinKind) === 'E') eCoins += reward.coins;
      else coins += reward.coins;
      total += 1;
      policies.push(o.rewardPolicy);
      if (o.correct && o.firstTry && !o.usedHint) firstTryClean += 1;
      if (o.usedHint) hintsUsed += 1;
    },

    finish(completed = true) {
      const stars = starsFor({ total, firstTryClean, hintsUsed, completed });
      const delta: SessionDelta = {
        batchId,
        profileId: opts.profileId,
        clientTs: opts.now(),
        v: 1,
        facts,
        levels: completed ? { [opts.levelId]: levelOfRun(opts.stage ?? 1, stars, xp) } : {},
        xp,
        coins,
        ...(eCoins > 0 ? { eCoins } : {}),
      };
      const local: Record<FactKey, FactLocalState> = {};
      for (const [key, stat] of working) local[key] = localStateOf(stat);
      const bonusPolicy = runBonusOf(policies);
      return bonusPolicy === 'full' ? { delta, local } : { delta, local, bonusPolicy };
    },
  };
}
