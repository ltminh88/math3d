import { describe, expect, it } from 'vitest';
import type { FactStat } from '../../learning/learning-types';
import { LOOK_UNITS } from '../content/look/look-units';
import { mappedNewKindSkills, newKindStageSkills } from '../content/new-kind-stage-skills';
import { SEED_UNIT_1 } from '../content/seed-unit-1';
import { ENGLISH_UNITS } from '../content/units';
import type { EnglishSkillId } from '../english-types';
import {
  createItemPlanner,
  isEnglishSkillPlannable,
  kindsForSkill,
  type PlannedRound,
  reviewRoundsFor,
  TRACE_ROUNDS_PER_RUN,
} from './item-planner';

const stat = (box: number, lastSeenSession = 0): FactStat => ({
  attempts: 1,
  correct: 1,
  totalMs: 1000,
  box,
  lastSeenSession,
  lastSeenAt: 0,
  streak: 0,
  fluent: false,
  errs: [],
});

describe('kindsForSkill', () => {
  it('maps letters/sounds/alphabet to letter-pick', () => {
    expect(kindsForSkill('en-letters-a-d')).toEqual(['letter-pick']);
    expect(kindsForSkill('en-sounds-a-d')).toEqual(['letter-pick']);
    expect(kindsForSkill('en-alphabet-order')).toEqual(['letter-pick']);
  });
  it('maps words/topics to listen + pairs, patterns to order + fill', () => {
    expect(kindsForSkill('en-words-a-d')).toEqual(['listen-pick-picture', 'match-pairs']);
    expect(kindsForSkill('en-topic-animals')).toEqual(['listen-pick-picture', 'match-pairs']);
    expect(kindsForSkill('en-pattern-i-like')).toEqual(['order-words', 'fill-pattern']);
  });
  it('maps Look word skills to listen + pairs, patterns to order + fill, phonics to letter-pick', () => {
    expect(kindsForSkill('en-look-starter-numbers')).toEqual([
      'listen-pick-picture',
      'match-pairs',
    ]);
    expect(kindsForSkill('en-look-u3-words')).toEqual(['listen-pick-picture', 'match-pairs']);
    expect(kindsForSkill('en-look-u3-pattern')).toEqual(['order-words', 'fill-pattern']);
    expect(kindsForSkill('en-look-u3-pattern-questions')).toEqual(['order-words', 'fill-pattern']);
    expect(kindsForSkill('en-look-starter-pattern')).toEqual(['order-words', 'fill-pattern']);
    expect(kindsForSkill('en-look-phonics-initial')).toEqual(['letter-pick']);
    expect(kindsForSkill('en-look-phonics-short-vowels')).toEqual(['letter-pick']);
  });

  it('maps the four new-kind skills per book (explicit checks beat the old prefix rules)', () => {
    expect(kindsForSkill('en-trace-lower')).toEqual(['trace-letter']);
    expect(kindsForSkill('en-trace-upper')).toEqual(['trace-letter']);
    expect(kindsForSkill('en-initial-sound-match')).toEqual(['same-initial-sound']);
    expect(kindsForSkill('en-listen-sentence')).toEqual(['listen-choose-sentence']);
    expect(kindsForSkill('en-look-trace')).toEqual(['trace-letter']);
    expect(kindsForSkill('en-look-initial-sound-match')).toEqual(['same-initial-sound']);
    expect(kindsForSkill('en-look-listen-sentence')).toEqual(['listen-choose-sentence']);
    expect(kindsForSkill('en-look-read-answer')).toEqual(['read-and-answer']);
  });
});

describe('isEnglishSkillPlannable (R204)', () => {
  it('the three trace skills are plannable once 3A fills the stage map', () => {
    for (const id of ['en-trace-lower', 'en-trace-upper', 'en-look-trace'] as const) {
      expect(isEnglishSkillPlannable(id)).toBe(true);
    }
  });

  it('the five 3B skills are plannable once 3B fills the stage map', () => {
    for (const id of [
      'en-initial-sound-match',
      'en-listen-sentence',
      'en-look-initial-sound-match',
      'en-look-listen-sentence',
      'en-look-read-answer',
    ] as const) {
      expect(isEnglishSkillPlannable(id)).toBe(true);
    }
  });

  it('a review-only skill is plannable — its kind is playable, only its stage is the review', () => {
    expect(isEnglishSkillPlannable('en-alphabet-order')).toBe(true);
  });

  it('ordinary skills are plannable', () => {
    expect(isEnglishSkillPlannable('en-letters-a-d')).toBe(true);
    expect(isEnglishSkillPlannable('en-look-u1-words')).toBe(true);
    expect(isEnglishSkillPlannable('en-look-phonics-initial')).toBe(true);
  });
});

describe('createItemPlanner', () => {
  it('is deterministic per seed and varies with the seed', () => {
    const run = (seed: number): PlannedRound[] => {
      const planner = createItemPlanner({ skills: SEED_UNIT_1.skillIds, stats: {}, seed });
      let last: PlannedRound | null = null;
      const out: PlannedRound[] = [];
      for (let i = 0; i < 16; i++) {
        last = planner.next(last);
        out.push(last);
      }
      return out;
    };
    expect(run(7)).toEqual(run(7));
    expect(run(7)).not.toEqual(run(8));
  });

  it('never repeats the same (skill, kind) twice in a row', () => {
    const planner = createItemPlanner({ skills: SEED_UNIT_1.skillIds, stats: {}, seed: 42 });
    let last: PlannedRound | null = null;
    for (let i = 0; i < 40; i++) {
      const next = planner.next(last);
      if (last) expect(`${next.skillId}:${next.kind}`).not.toBe(`${last.skillId}:${last.kind}`);
      last = next;
    }
  });

  it('plans the weakest skill first', () => {
    const stats = {
      'sk:en-letters-a-d': stat(5, 9),
      'sk:en-sounds-a-d': stat(4, 9),
      'sk:en-words-a-d': stat(1, 9),
      'sk:en-pattern-i-like': stat(3, 9),
      'sk:en-pattern-this-is': stat(2, 9),
    };
    const planner = createItemPlanner({ skills: SEED_UNIT_1.skillIds, stats, seed: 1 });
    expect(planner.next(null).skillId).toBe('en-words-a-d');
    expect(planner.next(null).skillId).toBe('en-pattern-this-is');
  });

  it('breaks box ties by oldest lastSeenSession', () => {
    const stats = {
      'sk:en-letters-a-d': stat(1, 5),
      'sk:en-sounds-a-d': stat(1, 1),
      'sk:en-words-a-d': stat(1, 9),
      'sk:en-pattern-i-like': stat(1, 3),
      'sk:en-pattern-this-is': stat(1, 7),
    };
    const planner = createItemPlanner({ skills: SEED_UNIT_1.skillIds, stats, seed: 1 });
    expect(planner.next(null).skillId).toBe('en-sounds-a-d');
    expect(planner.next(null).skillId).toBe('en-pattern-i-like');
  });

  it('throws on an empty pool', () => {
    expect(() => createItemPlanner({ skills: [], stats: {}, seed: 1 })).toThrow('empty skill pool');
  });

  it('the 3B stage map covers the letter, W/P, R and review stages', () => {
    expect(newKindStageSkills('cec', 10)).toEqual(['en-initial-sound-match', 'en-listen-sentence']);
    expect(newKindStageSkills('cec', 47)).toEqual(['en-initial-sound-match', 'en-listen-sentence']);
    expect(newKindStageSkills('cec', 9)).toEqual([]);
    expect(newKindStageSkills('look', 11)).toEqual(['en-look-listen-sentence']);
    expect(newKindStageSkills('look', 12)).toEqual(['en-look-listen-sentence']);
    expect(newKindStageSkills('look', 13)).toEqual(['en-look-read-answer']);
    expect(newKindStageSkills('look', 17)).toEqual(['en-look-initial-sound-match']);
    expect(newKindStageSkills('look', 52)).toEqual(['en-look-initial-sound-match']);
    // The Starter stages are not mapped: stage 9 has no pattern bank of its
    // own, stage 10's bank belongs to en-look-starter-pattern.
    expect(newKindStageSkills('look', 9)).toEqual([]);
    expect(newKindStageSkills('look', 10)).toEqual([]);
    expect(mappedNewKindSkills()).toEqual(
      new Set([
        'en-initial-sound-match',
        'en-listen-sentence',
        'en-look-initial-sound-match',
        'en-look-listen-sentence',
        'en-look-read-answer',
      ]),
    );
  });

  it('yields the 3B kinds once the 3B stage map is filled', () => {
    // A planner over exactly the five mapped skills cycles through all of
    // them, so all three kinds appear within a few rounds, every seed.
    const skills = [
      'en-initial-sound-match',
      'en-listen-sentence',
      'en-look-initial-sound-match',
      'en-look-listen-sentence',
      'en-look-read-answer',
    ] as const;
    const kinds = new Set<string>();
    for (let seed = 0; seed < 5; seed++) {
      const planner = createItemPlanner({ skills: [...skills], stats: {}, seed });
      let last: PlannedRound | null = null;
      for (let i = 0; i < 10; i++) {
        last = planner.next(last);
        kinds.add(last.kind);
      }
    }
    expect(kinds).toEqual(
      new Set(['same-initial-sound', 'listen-choose-sentence', 'read-and-answer']),
    );
  });
});

describe('spaced review (1A)', () => {
  const ownSkills = ['en-letters-e-h', 'en-sounds-e-h', 'en-words-e-h'] as const;
  const earlierSkills = ['en-letters-a-d', 'en-sounds-a-d', 'en-words-a-d'] as const;
  const earlierStats = {
    'sk:en-letters-a-d': stat(2, 9),
    'sk:en-sounds-a-d': stat(3, 9),
    'sk:en-words-a-d': stat(1, 9),
  };

  const plan = (options: {
    stats: Record<string, FactStat>;
    rounds?: number;
    earlierSkills?: readonly ('en-letters-a-d' | 'en-sounds-a-d' | 'en-words-a-d')[];
  }): PlannedRound[] => {
    const planner = createItemPlanner({
      skills: [...ownSkills],
      stats: options.stats,
      seed: 1,
      rounds: options.rounds,
      earlierSkills: options.earlierSkills,
    });
    const rounds: PlannedRound[] = [];
    let last: PlannedRound | null = null;
    for (let i = 0; i < (options.rounds ?? 10); i++) {
      last = planner.next(last);
      rounds.push(last);
    }
    return rounds;
  };

  it('scales review rounds with the run (8 and 10 → 2, 6 → 1)', () => {
    expect(reviewRoundsFor(8)).toBe(2);
    expect(reviewRoundsFor(10)).toBe(2);
    expect(reviewRoundsFor(6)).toBe(1);
  });

  it('stage 9+ with earlier stats → 2 review rounds from the weakest earlier skills', () => {
    const rounds = plan({ stats: earlierStats, rounds: 10, earlierSkills: [...earlierSkills] });
    const review = rounds.filter((r) => r.source === 'review');
    expect(review).toHaveLength(2);
    expect(review.map((r) => r.skillId)).toEqual(['en-words-a-d', 'en-letters-a-d']);
    expect(rounds.filter((r) => r.source === 'own')).toHaveLength(8);
    // Spread evenly through the run: rounds 3 and 7 (1-based).
    expect(rounds[2]?.source).toBe('review');
    expect(rounds[6]?.source).toBe('review');
    for (const round of review) expect(earlierSkills).toContain(round.skillId);
    for (const round of rounds.filter((r) => r.source === 'own')) {
      expect(ownSkills).toContain(round.skillId);
    }
  });

  it('no earlier attempts → 0 review rounds', () => {
    const rounds = plan({ stats: {}, rounds: 10, earlierSkills: [...earlierSkills] });
    expect(rounds.every((r) => r.source === 'own')).toBe(true);
  });

  it('stages 1–8 plan exactly as today (seeded snapshot)', () => {
    const stats = {
      'sk:en-letters-a-d': stat(5, 9),
      'sk:en-sounds-a-d': stat(4, 9),
      'sk:en-words-a-d': stat(1, 9),
      'sk:en-pattern-i-like': stat(3, 9),
      'sk:en-pattern-this-is': stat(2, 9),
    };
    const run = (
      extra: { rounds?: number; earlierSkills?: readonly EnglishSkillId[] } = {},
    ): PlannedRound[] => {
      const planner = createItemPlanner({
        skills: SEED_UNIT_1.skillIds,
        stats,
        seed: 7,
        ...extra,
      });
      const rounds: PlannedRound[] = [];
      let last: PlannedRound | null = null;
      for (let i = 0; i < 16; i++) {
        last = planner.next(last);
        rounds.push(last);
      }
      return rounds;
    };
    const today = run();
    expect(run({ rounds: 8 })).toEqual(today);
    expect(run({ rounds: 8, earlierSkills: [] })).toEqual(today);
  });

  it('review stages drill their whole block (the pool the run hands the planner)', () => {
    // 1A pins this content invariant so 1B/2B keep it: a review unit's
    // skillIds are the union of the skillIds of the units in its block
    // (`block` unset counts as one shared block).
    for (const units of [ENGLISH_UNITS, LOOK_UNITS]) {
      for (const unit of units.filter((u) => u.kind === 'review')) {
        const blockSkills = [
          ...new Set(units.filter((v) => v.block === unit.block).flatMap((v) => v.skillIds)),
        ];
        expect([...unit.skillIds].sort()).toEqual([...blockSkills].sort());
      }
    }
  });
});

describe('trace-letter rhythm (R246 (5))', () => {
  // CEC stage 10 ('A') as the run sees it: its own letter/sound/word skills
  // plus the two trace skills the stage map (trace-stage-skills.ts) merges
  // into the pool (english-run.ts, R238 (A)).
  const stage10Skills = [
    'en-letters-a-d',
    'en-sounds-a-d',
    'en-words-a-d',
    'en-trace-lower',
    'en-trace-upper',
  ] as const;

  const plan = (options: {
    seed: number;
    stats?: Record<string, FactStat>;
    rounds?: number;
    earlierSkills?: readonly EnglishSkillId[];
  }): PlannedRound[] => {
    const planner = createItemPlanner({
      skills: [...stage10Skills],
      stats: options.stats ?? {},
      seed: options.seed,
      rounds: options.rounds,
      earlierSkills: options.earlierSkills,
    });
    const rounds: PlannedRound[] = [];
    let last: PlannedRound | null = null;
    for (let i = 0; i < (options.rounds ?? 10); i++) {
      last = planner.next(last);
      rounds.push(last);
    }
    return rounds;
  };

  const traceRounds = (rounds: PlannedRound[]): PlannedRound[] =>
    rounds.filter((r) => r.kind === 'trace-letter');

  it('caps writing rounds at 2 per run and puts lowercase first', () => {
    for (let seed = 0; seed < 10; seed++) {
      const rounds = plan({ seed });
      const traced = traceRounds(rounds);
      expect(traced.length, `seed ${seed}`).toBeLessThanOrEqual(TRACE_ROUNDS_PER_RUN);
      expect(traced.length, `seed ${seed}`).toBeGreaterThan(0);
      expect(traced[0]?.skillId, `seed ${seed}`).toBe('en-trace-lower');
    }
  });

  it('caps writing rounds across own + review pools', () => {
    for (let seed = 0; seed < 10; seed++) {
      const rounds = plan({
        seed,
        stats: {
          'sk:en-trace-lower': stat(1),
          'sk:en-trace-upper': stat(1),
          'sk:en-letters-a-d': stat(1),
        },
        rounds: 16,
        earlierSkills: ['en-trace-lower', 'en-trace-upper', 'en-letters-a-d'],
      });
      const traced = traceRounds(rounds);
      expect(traced.length, `seed ${seed}`).toBeLessThanOrEqual(TRACE_ROUNDS_PER_RUN);
      expect(traced.length, `seed ${seed}`).toBeGreaterThan(0);
      expect(traced[0]?.skillId, `seed ${seed}`).toBe('en-trace-lower');
    }
  });
});
