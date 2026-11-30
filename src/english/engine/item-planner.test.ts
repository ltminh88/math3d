import { describe, expect, it } from 'vitest';
import type { FactStat } from '../../learning/learning-types';
import { newKindStageSkills } from '../content/new-kind-stage-skills';
import { SEED_UNIT_1 } from '../content/seed-unit-1';
import { traceStageSkills } from '../content/trace-stage-skills';
import { ENGLISH_SKILL_IDS } from '../english-skill-entries';
import { LOOK_SKILL_IDS } from '../look-skill-ids';
import { createItemPlanner, kindsForSkill, type PlannedRound } from './item-planner';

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

  it('never yields a new kind while the stage maps are empty (unreachable-kind guard)', () => {
    // Premise: both maps start empty (3A/3B fill them). Stage 8 reviews every
    // skill id, so without the pool filter a stage-8 run would yield a stub
    // kind about half the time and break the run.
    expect(traceStageSkills('cec', 9)).toEqual([]);
    expect(newKindStageSkills('look', 9)).toEqual([]);
    const newKinds = new Set([
      'trace-letter',
      'listen-choose-sentence',
      'read-and-answer',
      'same-initial-sound',
    ]);
    for (const skills of [ENGLISH_SKILL_IDS, LOOK_SKILL_IDS]) {
      for (let seed = 0; seed < 20; seed++) {
        const planner = createItemPlanner({ skills, stats: {}, seed });
        let last: PlannedRound | null = null;
        for (let i = 0; i < 24; i++) {
          last = planner.next(last);
          expect(newKinds.has(last.kind), `seed ${seed} yielded ${last.kind}`).toBe(false);
        }
      }
    }
  });

  it('throws when the pool is only unmapped new-kind skills', () => {
    expect(() =>
      createItemPlanner({
        skills: ['en-trace-lower', 'en-look-read-answer'],
        stats: {},
        seed: 1,
      }),
    ).toThrow('empty skill pool');
  });
});
