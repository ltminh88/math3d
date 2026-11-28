// Empty-book guard (R157): `startEnglishRun` resolves the empty result instead
// of rejecting when the stage has nothing to play — the scene then shows the
// done card with the empty line and the gate stays open. The empty path is
// exercised through the CEC book's real stage-1 skills (not only Look), with
// the unit's words emptied; a real content error is still logged.
import { afterEach, beforeEach, describe, expect, it, type Mock, vi } from 'vitest';
import { ENGLISH_BOOKS, type EnglishBook } from '../../english/english-books';
import type { EnglishSkillId, EnglishUnit } from '../../english/english-types';
import { FakeElement, stubDom } from '../../levels/shared/level-controller-test-harness';
import type { LevelLearning } from '../../levels/shared/level-types';
import { startEnglishRun } from './english-run';

function fakeLearning(record: Mock, sessionNo = 2): LevelLearning {
  // sessionNo seeds the run's planner: seed 2 picks a word-dependent skill
  // (`en-words-a-d`) first for CEC stage 1, so the empty unit throws on round
  // 0. (Pattern skills would play from their code bank even with no words,
  // so any other seed could mount a widget instead of throwing.)
  return {
    stats: () => ({}),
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
