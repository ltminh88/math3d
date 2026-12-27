// The maths stages on the page of the grade-1 child: which of them get a card, what stands on it
// and which block is open. The stage list is a stand-in: blocks grow side by side, so it has gaps,
// and stage 14 is written but not read through yet.
import { describe, expect, it, vi } from 'vitest';
import { grade1BlockName, grade1StageName } from '../../grade1/grade1-words';
import { mathBlockName, mathHomeBlocks } from './math-home-stage-cards';

vi.mock('../../grade1/grade1-stages', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../grade1/grade1-stages')>()),
  GRADE1_STAGES: [1, 2, 3, 7, 8, 14].map((stage) => ({ stage, skills: [] })),
  GRADE1_READY_STAGES: [1, 2, 3, 7, 8],
}));

/** Best stars per stage, from "stage: stars". */
const starsOf = (won: Record<number, number>): number[] =>
  Array.from({ length: 14 }, (_, i) => won[i + 1] ?? 0);

const blocks = (won: Record<number, number> = {}) => mathHomeBlocks('grade1', starsOf(won));
const cards = (won?: Record<number, number>) => blocks(won).flatMap((block) => block.cards);
const stagesThat = (keep: 'enterable' | 'next' | 'lockHint', won?: Record<number, number>) =>
  cards(won)
    .filter((card) => card[keep])
    .map((card) => card.stage);

describe('maths stages on the page of the grade-1 child', () => {
  it('gives a card to the stages that are ready, in the blocks they belong to', () => {
    expect(blocks().map((block) => block.cards.map((card) => card.stage))).toEqual([
      [1, 2, 3],
      [7, 8],
    ]);
  });

  it('calls stages and blocks by their names', () => {
    expect(cards()[0]?.name).toBe(grade1StageName(1));
    expect(blocks().map(mathBlockName)).toEqual([grade1BlockName(1), grade1BlockName(2)]);
  });

  it('opens the first stage of every block from the start', () => {
    expect(stagesThat('enterable')).toEqual([1, 7]);
    expect(cards()[0]).toMatchObject({ status: 'open', stars: 0, starsText: '☆☆☆' });
  });

  it('opens the next stage of a block after one star', () => {
    expect(stagesThat('enterable', { 7: 1 })).toEqual([1, 7, 8]);
    expect(cards({ 1: 1 })[0]).toMatchObject({ status: 'completed', starsText: '★☆☆' });
    expect(stagesThat('enterable', { 1: 1 })).toEqual([1, 2, 7]);
  });

  it('never asks for two stars', () => {
    expect(stagesThat('lockHint')).toEqual([]);
  });

  it('counts the stages passed and the stars of each block', () => {
    expect(blocks({ 1: 3, 2: 1, 7: 2 })).toMatchObject([
      { passed: 2, stars: 4 },
      { passed: 1, stars: 2 },
    ]);
  });

  it('points at the first open stage without a star, and opens its block', () => {
    expect(stagesThat('next')).toEqual([1]);
    expect(blocks().map((block) => block.open)).toEqual([true, false]);
    expect(stagesThat('next', { 1: 1, 2: 1, 3: 2 })).toEqual([7]);
    expect(blocks({ 1: 1, 2: 1, 3: 2 }).map((block) => block.open)).toEqual([false, true]);
  });

  it('points at the last stage when every one has stars, not at one still being written', () => {
    const all = { 1: 1, 2: 2, 3: 3, 7: 1, 8: 1 };
    expect(stagesThat('next', all)).toEqual([8]);
    expect(blocks(all).map((block) => block.open)).toEqual([false, true]);
  });

  it('has nothing for the grade-3 child', () => {
    expect(mathHomeBlocks('grade3', starsOf({}))).toEqual([]);
  });
});
