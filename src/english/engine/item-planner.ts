// Item planner (Phase 1B, pure): weakest skill first by Leitner, seeded so the
// run is deterministic per seed, and never the same (skill, kind) twice in a row.
// The run picks one round at a time; the planner cycles the weakest-first order
// and rolls the kind, retrying when it would repeat the previous round.
import type { FactKey } from '../../learning/fact-key';
import type { FactStat } from '../../learning/learning-types';
import { mulberry32, shuffle } from '../../learning/seeded-rng';
import { mappedNewKindSkills } from '../content/new-kind-stage-skills';
import { mappedTraceSkills } from '../content/trace-stage-skills';
import type { EnglishItemKind, EnglishSkillId } from '../english-types';

/** The four expansion kinds (3A/3B): only plannable once a stage map schedules them. */
const NEW_KINDS: readonly EnglishItemKind[] = [
  'trace-letter',
  'listen-choose-sentence',
  'read-and-answer',
  'same-initial-sound',
];

/**
 * True when a run can yield a round for this skill (R204): a skill whose
 * kinds are all new kinds is plannable only once a stage map schedules it
 * (3A/3B fill the maps). Until then no run can play it, so the sticker book
 * hides it and daily practice never picks it. A review-only skill such as
 * `en-alphabet-order` IS plannable — its kind is playable, only its stage is
 * the review — so "has a stage" alone would hide a skill the child can earn.
 */
export function isEnglishSkillPlannable(skillId: EnglishSkillId): boolean {
  if (!kindsForSkill(skillId).every((k) => NEW_KINDS.includes(k))) return true;
  return mappedTraceSkills().has(skillId) || mappedNewKindSkills().has(skillId);
}

/** Which item kinds a skill can generate (2A owns the word/sentence banks). */
export function kindsForSkill(skillId: EnglishSkillId): readonly EnglishItemKind[] {
  // The four new-kind skills first: the old prefix rules below would
  // mis-capture them (`en-look-trace` → the Look fallthrough, the CEC three
  // → the order/fill default).
  if (skillId === 'en-trace-lower' || skillId === 'en-trace-upper' || skillId === 'en-look-trace')
    return ['trace-letter'];
  if (skillId === 'en-initial-sound-match' || skillId === 'en-look-initial-sound-match')
    return ['same-initial-sound'];
  if (skillId === 'en-listen-sentence' || skillId === 'en-look-listen-sentence')
    return ['listen-choose-sentence'];
  if (skillId === 'en-look-read-answer') return ['read-and-answer'];
  if (skillId.startsWith('en-letters-') || skillId.startsWith('en-sounds-')) {
    return ['letter-pick'];
  }
  if (skillId === 'en-alphabet-order') return ['letter-pick'];
  if (skillId.startsWith('en-words-') || skillId.startsWith('en-topic-')) {
    return ['listen-pick-picture', 'match-pairs'];
  }
  // Look 1 (Phase 4): pattern skills order/fill their own sentences; phonics
  // skills pick letters; every other Look skill is a word skill. 2B adds the
  // question-form pattern skills (`-pattern-questions`); the Starter pattern
  // skill ends with `-pattern`, so the rule below already covers it.
  if (skillId.startsWith('en-look-')) {
    if (skillId.endsWith('-pattern') || skillId.endsWith('-pattern-questions'))
      return ['order-words', 'fill-pattern'];
    if (skillId.startsWith('en-look-phonics-')) return ['letter-pick'];
    return ['listen-pick-picture', 'match-pairs'];
  }
  return ['order-words', 'fill-pattern'];
}

export interface PlannedRound {
  readonly skillId: EnglishSkillId;
  readonly kind: EnglishItemKind;
  /** 'own' drills this stage's skills; 'review' reaches back to earlier stages. */
  readonly source: 'own' | 'review';
}

export interface ItemPlanner {
  /** The next round. Never the same (skill, kind) as `last` when the pool allows it. */
  next(last: PlannedRound | null): PlannedRound;
}

export interface ItemPlannerOptions {
  /** Skills in this run's pool (the stage unit's skillIds). */
  readonly skills: readonly EnglishSkillId[];
  readonly stats: Readonly<Record<FactKey, FactStat | undefined>>;
  readonly seed: number;
  /** Rounds in this run (from book.roundsFor(stage)). Needed to scale review slots. */
  readonly rounds?: number;
  /**
   * Skills of earlier stages (the spaced-review pool, 1A). The run passes
   * this only from stage 9 — stages 1–8 pass nothing and plan exactly as
   * before. A review round draws from the weakest of these with ≥ 1 attempt.
   */
  readonly earlierSkills?: readonly EnglishSkillId[];
}

/**
 * Review rounds in a run: 2 of 8, scaled with the rounds (`rounds / 4`).
 * The spec writes `round(rounds / 4)`; `Math.round` would give 3 for a
 * 10-round stage, against the validated "10 rounds, 2 of them review"
 * (plan Validation Log 2026-11-30), so this floors: 2 for 8- and 10-round
 * stages, 1 for a 6-round reading stage.
 */
export function reviewRoundsFor(rounds: number): number {
  return Math.floor(rounds / 4);
}

/** R246 (5): at most 2 writing-practice rounds per run — a CEC letter stage
 * would otherwise draw 4 of 10 rounds as tracing (a, A, a, A). */
export const TRACE_ROUNDS_PER_RUN = 2;

/** A skill whose only kind is tracing (en-trace-lower/upper, en-look-trace). */
const isTraceSkill = (skillId: EnglishSkillId): boolean =>
  kindsForSkill(skillId)[0] === 'trace-letter';

/** 1-based round numbers that review, spread evenly through the run. */
function reviewPositions(rounds: number, reviewRounds: number): ReadonlySet<number> {
  const positions = new Set<number>();
  for (let i = 0; i < reviewRounds; i++) {
    positions.add(Math.round(((i + 1) * rounds) / (reviewRounds + 1)));
  }
  return positions;
}

export function createItemPlanner(options: ItemPlannerOptions): ItemPlanner {
  // Phase 0 composition (see isEnglishSkillPlannable): a skill whose kinds
  // are all new kinds stays out of the pool until a stage map schedules it —
  // the per-kind generator is still a stub, and a yielded round would throw
  // and break the run. Stage 8 reviews every skill id, so without this
  // filter a stage-8 run would hit a stub about half the time.
  const skills = options.skills.filter(isEnglishSkillPlannable);
  if (skills.length === 0) throw new Error('createItemPlanner: empty skill pool');
  const rng = mulberry32(options.seed);
  const boxOf = (skillId: EnglishSkillId): number => options.stats[`sk:${skillId}`]?.box ?? 1;
  const seenOf = (skillId: EnglishSkillId): number =>
    options.stats[`sk:${skillId}`]?.lastSeenSession ?? 0;
  // Weakest first; ties keep their seeded shuffle order (Array.sort is stable).
  const weakestFirst = (pool: readonly EnglishSkillId[]): EnglishSkillId[] => {
    const sorted = shuffle(rng, pool).sort((a, b) => boxOf(a) - boxOf(b) || seenOf(a) - seenOf(b));
    // R246 (5): on a full tie (same box, same last-seen) the lowercase trace
    // skill goes before the uppercase one — the child meets 'a' before 'A'.
    // A pairwise tie-break cannot live in the comparator (it is not a total
    // order: every other skill ties with both, so the sort may still leave
    // upper first), so the pair is swapped after sorting. Only this pair is
    // ordered; every other tie keeps its shuffle order.
    const lowerAt = sorted.indexOf('en-trace-lower');
    const upperAt = sorted.indexOf('en-trace-upper');
    if (
      lowerAt >= 0 &&
      upperAt >= 0 &&
      lowerAt > upperAt &&
      boxOf('en-trace-lower') === boxOf('en-trace-upper') &&
      seenOf('en-trace-lower') === seenOf('en-trace-upper')
    ) {
      const lower = sorted[lowerAt] as EnglishSkillId;
      const upper = sorted[upperAt] as EnglishSkillId;
      sorted[lowerAt] = upper;
      sorted[upperAt] = lower;
    }
    return sorted;
  };
  const order = weakestFirst(skills);
  // 1A spaced review: the weakest earlier skills with ≥ 1 attempt, in the
  // same weakest-first order. Empty when the run passes no earlier skills
  // (stages 1–8) or none was attempted — then the plan is exactly today's.
  const reviewPool = weakestFirst(
    (options.earlierSkills ?? []).filter(
      (s) => isEnglishSkillPlannable(s) && (options.stats[`sk:${s}`]?.attempts ?? 0) >= 1,
    ),
  );
  const reviewRounds =
    options.rounds !== undefined && reviewPool.length > 0 ? reviewRoundsFor(options.rounds) : 0;
  const reviewAt =
    reviewRounds > 0 && options.rounds !== undefined
      ? reviewPositions(options.rounds, reviewRounds)
      : new Set<number>();
  let roundIndex = 0;
  // R246 (5): writing rounds drawn so far in this run (own + review pools).
  let traceDrawn = 0;
  const draw = (
    pool: readonly EnglishSkillId[],
    cursor: { value: number },
    last: PlannedRound | null,
  ): { skillId: EnglishSkillId; kind: EnglishItemKind } => {
    for (let tries = 0; tries < pool.length; tries++) {
      const skillId = pool[cursor.value % pool.length] as EnglishSkillId;
      cursor.value += 1;
      // R246 (5): once the run has drawn its writing rounds, a trace skill
      // is skipped (the try is consumed, like the no-repeat skip below).
      if (traceDrawn >= TRACE_ROUNDS_PER_RUN && isTraceSkill(skillId)) continue;
      const kinds = kindsForSkill(skillId);
      const kind = kinds[Math.floor(rng() * kinds.length)] as EnglishItemKind;
      if (last && last.skillId === skillId && last.kind === kind) continue;
      return { skillId, kind };
    }
    // Single-skill, single-kind pool: a repeat is unavoidable.
    let skillId = pool[cursor.value % pool.length] as EnglishSkillId;
    cursor.value += 1;
    // R246 (5): the cap must hold even when the no-repeat skip consumed the
    // other tries — if the fallback would return a trace skill past the cap,
    // take a non-trace skill from the pool instead (a trace-only pool still
    // returns trace: the cap cannot be met there).
    if (traceDrawn >= TRACE_ROUNDS_PER_RUN && isTraceSkill(skillId)) {
      skillId = (pool.find((s) => !isTraceSkill(s)) ?? skillId) as EnglishSkillId;
    }
    return { skillId, kind: kindsForSkill(skillId)[0] as EnglishItemKind };
  };
  const ownCursor = { value: 0 };
  const reviewCursor = { value: 0 };
  return {
    next(last) {
      roundIndex += 1;
      if (reviewAt.has(roundIndex)) {
        const picked = draw(reviewPool, reviewCursor, last);
        if (picked.kind === 'trace-letter') traceDrawn += 1;
        return { ...picked, source: 'review' };
      }
      const picked = draw(order, ownCursor, last);
      if (picked.kind === 'trace-letter') traceDrawn += 1;
      return { ...picked, source: 'own' };
    },
  };
}
