// Empty-book guard (R157): `startEnglishRun` resolves the empty result instead
// of rejecting when the stage has nothing to play — the scene then shows the
// done card with the empty line and the gate stays open. The empty path is
// exercised through the CEC book's real stage-1 skills (not only Look), with
// the unit's words emptied; a real content error is still logged.
import { afterEach, beforeEach, describe, expect, it, type Mock, vi } from 'vitest';
import { WORD_BANK_E_H } from '../../english/content/word-bank-e-h';
import { generateItem } from '../../english/engine/item-generators';
import { kindsForSkill } from '../../english/engine/item-planner';
import { isHumanWord } from '../../english/engine/items/initial-sound-item';
import { ENGLISH_BOOKS, type EnglishBook } from '../../english/english-books';
import type { EnglishItem, EnglishSkillId, EnglishUnit } from '../../english/english-types';
import type { FactStat } from '../../learning/learning-types';
import { mulberry32 } from '../../learning/seeded-rng';
import { FakeElement, stubDom } from '../../levels/shared/level-controller-test-harness';
import type { LevelLearning } from '../../levels/shared/level-types';
import {
  type EnglishRunResult,
  earlierSkillIds,
  getEnglishRunLive,
  stageMapSkills,
  startEnglishRun,
  unitForSkill,
} from './english-run';

function fakeLearning(
  record: Mock,
  sessionNo = 2,
  stats: Record<string, FactStat> = {},
): LevelLearning {
  // sessionNo seeds the run's planner: seed 2 picks a word-dependent skill
  // (`en-words-a-d`) first for CEC stage 1, so the empty unit throws on round
  // 0. (Pattern skills would play from their code bank even with no words,
  // so any other seed could mount a widget instead of throwing.)
  return {
    stats: () => stats,
    sessionNo,
    planSession: () => [],
    record,
    rng: () => 0.5,
  } as unknown as LevelLearning;
}

describe('startEnglishRun empty-book guard (R157)', () => {
  beforeEach(() => stubDom());
  afterEach(() => vi.unstubAllGlobals());

  it('resolves the empty result, silently, when the CEC stage has no words', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const cec = ENGLISH_BOOKS.cec;
      const emptyBook: EnglishBook = {
        ...cec,
        unitForStage: (stage) => ({ ...cec.unitForStage(stage), words: [], items: [] }),
      };
      const record = vi.fn();
      const result = await startEnglishRun({
        book: emptyBook,
        stage: 1,
        ui: new FakeElement() as unknown as HTMLElement,
        learning: fakeLearning(record),
      });
      expect(result).toEqual({ completed: false, roundsPlayed: 0, correctCount: 0 });
      expect(record).not.toHaveBeenCalled();
      expect(errorSpy).not.toHaveBeenCalled();
    } finally {
      errorSpy.mockRestore();
    }
  });

  it('logs a real content error but still resolves the empty result', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const brokenBook: EnglishBook = {
        ...ENGLISH_BOOKS.cec,
        unitForStage: (): EnglishUnit => ({
          id: 'cec-broken',
          stage: 1,
          title: 'Broken',
          skillIds: ['en-pattern-nope' as EnglishSkillId],
          words: [{ word: 'cat', gloss: 'con mèo', picture: '🐱' }],
          items: [],
        }),
      };
      const result = await startEnglishRun({
        book: brokenBook,
        stage: 1,
        ui: new FakeElement() as unknown as HTMLElement,
        learning: fakeLearning(vi.fn()),
      });
      expect(result).toEqual({ completed: false, roundsPlayed: 0, correctCount: 0 });
      expect(errorSpy).toHaveBeenCalledTimes(1);
      expect(String(errorSpy.mock.calls[0]?.[1])).toContain('no sentence bank');
    } finally {
      errorSpy.mockRestore();
    }
  });
});

describe('startEnglishRun per-stage rounds (1A)', () => {
  beforeEach(() => stubDom());
  afterEach(() => vi.unstubAllGlobals());

  /** The shell's Next button, reached through the stub DOM tree. */
  const nextButton = (ui: FakeElement): FakeElement => {
    const root = ui.children[0] as FakeElement;
    const footer = root.children[3] as FakeElement;
    return footer.children[1] as FakeElement;
  };

  /**
   * Drive the run by tapping Next once per round, recording the skill each
   * round drills, then await the run's result.
   */
  const drive = async (
    ui: FakeElement,
    rounds: number,
    run: Promise<EnglishRunResult>,
  ): Promise<{ result: EnglishRunResult; skills: (EnglishSkillId | null)[] }> => {
    const skills: (EnglishSkillId | null)[] = [];
    for (let i = 0; i < rounds; i++) {
      await new Promise((resolve) => setTimeout(resolve, 0));
      skills.push(getEnglishRunLive().skillId as EnglishSkillId | null);
      nextButton(ui).click();
    }
    return { result: await run, skills };
  };

  /** A 10-round stage-9 unit drilling only E–H letters (its own skill). */
  const stage9Book = (): EnglishBook => {
    const cec = ENGLISH_BOOKS.cec;
    const stage9: EnglishUnit = {
      id: 'unit-9',
      stage: 9,
      title: 'E–H+',
      skillIds: ['en-letters-e-h'],
      words: WORD_BANK_E_H,
      items: [],
      rounds: 10,
    };
    return {
      ...cec,
      roundsFor: (stage) => (stage === 9 ? 10 : cec.roundsFor(stage)),
      unitForStage: (stage) => (stage === 9 ? stage9 : cec.unitForStage(stage)),
    };
  };

  const attemptedStat = (box: number): FactStat => ({
    attempts: 5,
    correct: 1,
    totalMs: 1000,
    box,
    lastSeenSession: 9,
    lastSeenAt: 0,
    streak: 0,
    fluent: false,
    errs: [],
  });

  it('a 10-round stage-9 run plays 10 rounds, 2 of them review, and completes', async () => {
    const record = vi.fn();
    const ui = new FakeElement();
    const run = startEnglishRun({
      book: stage9Book(),
      stage: 9,
      ui: ui as unknown as HTMLElement,
      learning: fakeLearning(record, 2, {
        'sk:en-words-a-d': attemptedStat(1),
        'sk:en-letters-a-d': attemptedStat(2),
        'sk:en-sounds-a-d': attemptedStat(3),
      }),
    });
    const { result, skills } = await drive(ui, 10, run);
    expect(result.completed).toBe(true);
    expect(result.roundsPlayed).toBe(10);
    // The driver taps Next without solving, so the budget counts every round
    // correct (no reveal) — correctCount is not asserted here.
    expect(record).toHaveBeenCalledTimes(10);
    // Own rounds drill E–H letters; review rounds (3 and 7) drill the two
    // weakest earlier skills, weakest first.
    expect(skills).toEqual([
      'en-letters-e-h',
      'en-letters-e-h',
      'en-words-a-d',
      'en-letters-e-h',
      'en-letters-e-h',
      'en-letters-e-h',
      'en-letters-a-d',
      'en-letters-e-h',
      'en-letters-e-h',
      'en-letters-e-h',
    ]);
  });

  it('a stage-1 run still plays 8 rounds and completes', async () => {
    const record = vi.fn();
    const ui = new FakeElement();
    const run = startEnglishRun({
      book: ENGLISH_BOOKS.cec,
      stage: 1,
      ui: ui as unknown as HTMLElement,
      learning: fakeLearning(record),
    });
    const { result } = await drive(ui, 8, run);
    expect(result.completed).toBe(true);
    expect(result.roundsPlayed).toBe(8);
    // The driver taps Next without solving (see the stage-9 test above).
    expect(record).toHaveBeenCalledTimes(8);
  });
});

describe('stageMapSkills (3A, R238 (A))', () => {
  it('a single-letter stage has trace + the two 3B kinds in its pool (CEC 10)', () => {
    // 3B filled the new-kind stage map, so the two CEC kinds join the pool.
    expect(stageMapSkills(ENGLISH_BOOKS.cec, 10)).toEqual([
      'en-trace-lower',
      'en-trace-upper',
      'en-initial-sound-match',
      'en-listen-sentence',
    ]);
  });

  it('a Look review stage has trace + the 3B kind in its pool (Look 17)', () => {
    // 3B filled the new-kind stage map, so the initial-sound kind joins.
    expect(stageMapSkills(ENGLISH_BOOKS.look, 17)).toEqual([
      'en-look-trace',
      'en-look-initial-sound-match',
    ]);
  });

  it('a recog stage and a CEC review stage have no trace in the pool', () => {
    expect(stageMapSkills(ENGLISH_BOOKS.cec, 9)).toEqual([]);
    // R277: stage 15 maps en-listen-sentence (review bank) — still no trace.
    expect(stageMapSkills(ENGLISH_BOOKS.cec, 15)).toEqual(['en-listen-sentence']);
  });
});

describe('review rounds never throw (R271)', () => {
  // ~20k generations: a heavy sweep, so it gets its own timeout (the 5 s
  // default flakes under parallel load on a slow machine, not a real bug).
  it('every stage × every skill in the review pool generates, 3 seeds × 3 tiers', {
    timeout: 30_000,
  }, () => {
    // R272: a long (non-short) vowel never answers a same-initial-sound
    // round, and no grid shows more than one human figure — the review path
    // (and daily, which draws the same way) must hold the same rules.
    const longVowel = new Set([
      'arm',
      'aunt',
      'artist',
      'unicorn',
      'eye',
      'xylophone',
      'eat',
      'ear',
      'eight',
      'ice',
      'island',
      'owl',
      'ocean',
    ]);
    for (const book of [ENGLISH_BOOKS.cec, ENGLISH_BOOKS.look]) {
      const lastStage = book.id === 'cec' ? 49 : 52;
      for (let stage = 9; stage <= lastStage; stage++) {
        const unit = book.unitForStage(stage);
        if (unit.kind === 'review') continue;
        for (const skillId of earlierSkillIds(book, stage)) {
          const reviewUnit = unitForSkill(book, stage, skillId);
          for (const kind of kindsForSkill(skillId)) {
            for (let seed = 0; seed < 3; seed++) {
              for (const tier of [1, 2, 3] as const) {
                let item: EnglishItem | undefined;
                expect(() => {
                  item = generateItem(
                    skillId,
                    kind,
                    tier,
                    reviewUnit,
                    mulberry32(seed * 100 + stage),
                  );
                }, `${book.id} stage ${stage} skill ${skillId} kind ${kind} tier ${tier} seed ${seed}`).not.toThrow();
                if (item?.kind !== 'same-initial-sound') continue;
                for (const word of item.answers) {
                  expect(longVowel.has(word.toLowerCase())).toBe(false);
                }
                const humans = item.choices.filter((c) => isHumanWord(c.word));
                expect(humans.length).toBeLessThanOrEqual(1);
              }
            }
          }
        }
      }
    }
  });

  it('a stage-map skill reviews from its mapped stage, not the current unit (R271)', () => {
    // CEC 14 is a recog stage ("E–H nhận biết"); the initial-sound skill it
    // reviews belongs to stage 10 ('A'), whose title is the target letter.
    expect(unitForSkill(ENGLISH_BOOKS.cec, 14, 'en-initial-sound-match').stage).toBe(10);
    expect(unitForSkill(ENGLISH_BOOKS.cec, 44, 'en-initial-sound-match').stage).toBe(10);
    // Look 49 reviews the initial-sound skill from stage 17, the first block
    // review that maps it — not from the small U12 unit.
    expect(unitForSkill(ENGLISH_BOOKS.look, 49, 'en-look-initial-sound-match').stage).toBe(17);
    expect(unitForSkill(ENGLISH_BOOKS.look, 51, 'en-look-initial-sound-match').stage).toBe(17);
  });
});
