// "Gợi ý" can place the last pair of a sentence board and so end the round. What the game placed
// still counts against the reward, whoever placed the last one.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LOOK_WB_UNITS } from '../../english/content/look-wb/look-wb-units';
import { generateItem } from '../../english/engine/item-generators';
import { createLastRunItems } from '../../learning/last-run-items';
import { mulberry32 } from '../../learning/seeded-rng';
import type { QuestionOutcome } from '../../learning/session-recorder';
import { FakeElement, stubDom } from '../../levels/shared/level-controller-test-harness';
import type { LevelLearning } from '../../levels/shared/level-types';
import { playEnglishRound } from './english-run-round';
import type { EnglishRoundContext } from './english-run-round-types';
import { createEnglishRunSpeech } from './english-run-speech';
import { buildEnglishRunShell } from './english-run-widgets';
import type { EnglishSpeaker } from './english-speaker';

/** The board's buttons by the word or the picture they show. */
const board = vi.hoisted(() => ({
  words: new Map<string, HTMLElement>(),
  pictures: new Map<string, HTMLElement>(),
}));
vi.mock('./pair-cell-columns', async (original) => {
  const real = await original<typeof import('./pair-cell-columns')>();
  const createPairCellColumns: typeof real.createPairCellColumns = (...given) => {
    board.words = given[3];
    board.pictures = given[4];
    return real.createPairCellColumns(...given);
  };
  return { ...real, createPairCellColumns };
});

const SKILL = 'en-lwb-sentence-match';

/** A sentence board on the screen, nothing matched yet. */
async function asked() {
  const unit = LOOK_WB_UNITS[20];
  if (!unit) throw new Error('the workbook has no such stage');
  const item = generateItem(SKILL, 'match-pairs', 1, unit, mulberry32(3));
  if (item.kind !== 'match-pairs') throw new Error('a sentence board was asked for');
  const outcomes: QuestionOutcome[] = [];
  const shell = buildEnglishRunShell(document as unknown as Document, { onParentUnlock: () => {} });
  const speaker = {
    isAvailable: () => false,
    speak: async () => 'started',
    dispose: () => {},
  } as unknown as EnglishSpeaker;
  const ctx: EnglishRoundContext = {
    round: 0,
    total: 1,
    planner: { next: () => ({ skillId: SKILL, kind: 'match-pairs', source: 'own' }) },
    last: null,
    unit,
    bookId: 'look-wb',
    learning: {
      stats: () => ({}),
      sessionNo: 1,
      planSession: () => [],
      record: (outcome: QuestionOutcome) => outcomes.push(outcome),
      rng: mulberry32(1),
    } as unknown as LevelLearning,
    packItems: [item],
    packRefItems: [item],
    packGate: { stage: 21, itemStages: [21] },
    usedPack: new Set<number>(),
    shown: [],
    lastRun: createLastRunItems(null).begin('round'),
    shell,
    speaker,
    speech: createEnglishRunSpeech(speaker, shell.say),
    aborted: () => false,
    setLive: () => {},
  };
  const round = playEnglishRound(ctx);
  await new Promise((resolve) => setTimeout(resolve, 0));
  return {
    pairs: item.pairs,
    outcomes,
    hint: shell.hintButton,
    askForHint: () => (shell.hintButton as unknown as { onclick(): void }).onclick(),
    solved: () => !shell.nextButton.hidden,
    match: (index: number) => {
      const pair = item.pairs[index];
      if (!pair) throw new Error('no such pair');
      board.words.get(pair.word)?.click();
      board.pictures.get(pair.picture)?.click();
    },
    next: () => {
      shell.resolveNext();
      return round;
    },
  };
}

describe('a hint that places the last pair of a sentence board', () => {
  beforeEach(() => {
    stubDom();
    // The lines between the pairs are drawn from cell to cell.
    const place = { left: 0, top: 0, right: 10, bottom: 10, width: 10, height: 10 };
    Object.assign(FakeElement.prototype, { getBoundingClientRect: () => place });
  });
  afterEach(() => vi.unstubAllGlobals());

  it.each([1, 2])('counts every pair it placed: %i', async (byHint) => {
    const round = await asked();
    for (let i = 0; i < round.pairs.length - byHint; i += 1) round.match(i);
    expect(round.solved()).toBe(false);
    for (let i = 0; i < byHint; i += 1) round.askForHint();
    expect(round.solved()).toBe(true);
    expect(round.outcomes).toMatchObject([
      { correct: true, firstTry: false, usedHint: true, missCount: byHint },
    ]);
    // Nothing is left to help with.
    expect(round.hint.disabled).toBe(true);
    await round.next();
    expect(round.outcomes).toHaveLength(1);
  });

  it('counts nothing when the child matches the board alone', async () => {
    const round = await asked();
    for (let i = 0; i < round.pairs.length; i += 1) round.match(i);
    expect(round.outcomes).toMatchObject([{ correct: true, firstTry: true, usedHint: false }]);
    expect(round.outcomes[0]?.missCount ?? 0).toBe(0);
  });
});
