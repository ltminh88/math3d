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
  // skills pick letters; every other Look skill is a word skill.
  if (skillId.startsWith('en-look-')) {
    if (skillId.endsWith('-pattern')) return ['order-words', 'fill-pattern'];
    if (skillId.startsWith('en-look-phonics-')) return ['letter-pick'];
    return ['listen-pick-picture', 'match-pairs'];
  }
  return ['order-words', 'fill-pattern'];
}

export interface PlannedRound {
  readonly skillId: EnglishSkillId;
  readonly kind: EnglishItemKind;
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
}

export function createItemPlanner(options: ItemPlannerOptions): ItemPlanner {
  // Phase 0 composition: a skill whose kinds are all new kinds is plannable
  // only once a stage map schedules it (3A/3B fill the maps). Until then the
  // skill stays in the catalog and the sticker book, but no run can yield its
  // kind — the per-kind generator is still a stub, and a yielded round would
  // throw and break the run. Stage 8 reviews every skill id, so without this
  // filter a stage-8 run would hit a stub about half the time.
  const mapped = new Set([...mappedTraceSkills(), ...mappedNewKindSkills()]);
  const skills = options.skills.filter(
    (s) => !kindsForSkill(s).every((k) => NEW_KINDS.includes(k)) || mapped.has(s),
  );
  if (skills.length === 0) throw new Error('createItemPlanner: empty skill pool');
  const rng = mulberry32(options.seed);
  const boxOf = (skillId: EnglishSkillId): number => options.stats[`sk:${skillId}`]?.box ?? 1;
  const seenOf = (skillId: EnglishSkillId): number =>
    options.stats[`sk:${skillId}`]?.lastSeenSession ?? 0;
  // Weakest first; ties keep their seeded shuffle order (Array.sort is stable).
  const order = shuffle(rng, skills).sort((a, b) => boxOf(a) - boxOf(b) || seenOf(a) - seenOf(b));
  let index = 0;
  return {
    next(last) {
      for (let tries = 0; tries < order.length; tries++) {
        const skillId = order[index % order.length] as EnglishSkillId;
        index += 1;
        const kinds = kindsForSkill(skillId);
        const kind = kinds[Math.floor(rng() * kinds.length)] as EnglishItemKind;
        if (last && last.skillId === skillId && last.kind === kind) continue;
        return { skillId, kind };
      }
      // Single-skill, single-kind pool: a repeat is unavoidable.
      const skillId = order[index % order.length] as EnglishSkillId;
      index += 1;
      return { skillId, kind: kindsForSkill(skillId)[0] as EnglishItemKind };
    },
  };
}
