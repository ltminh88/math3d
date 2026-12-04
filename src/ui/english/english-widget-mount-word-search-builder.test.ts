import { describe, expect, it, vi } from 'vitest';
import type { EnglishItem, SentenceBuilderItem, WordSearchItem } from '../../english/english-types';
import { questionReward, traceTier } from '../../learning/scoring';
import { autoHelpAfterMisses, kindTraits, placedTilesForTier } from './english-kind-traits';
import { runHintStep } from './english-run-hint';
import { glossesFor, speakTextFor } from './english-widget-mount';

const search: WordSearchItem = {
  kind: 'word-search',
  skillId: 'en-lwb-word-search',
  source: 'own',
  rows: ['penxqz', 'qzxqkx', 'xqzxiz', 'zxqztq', 'qzxqex', 'xqzxqz'],
  words: [
    { word: 'pen', picture: '🖊️', row: 0, col: 0, across: true },
    { word: 'kite', picture: '🪁', row: 1, col: 4, across: false },
  ],
  showWords: false,
};

const builder: SentenceBuilderItem = {
  kind: 'sentence-builder',
  skillId: 'en-lwb-sentence-builder',
  source: 'own',
  cards: ['I', 'fly', 'my', 'kite'],
  picture: '🪁',
  showPicture: true,
};

/** The coins a round pays after `misses` wrong tries and `placed` hint placements. */
function coins(item: EnglishItem, misses: number, placed: number, correct = true): number {
  const usedHint = placed > 0;
  const tier = traceTier({
    budgetMisses: misses,
    traceMisses: 0,
    isTrace: false,
    anyMissPaysNothing: kindTraits(item.kind).anyMissPaysNothing,
    placedTiles: placedTilesForTier(item, placed),
    usedHint,
    firstTry: misses === 0 && !usedHint,
  });
  return questionReward({ correct, ...tier, usedHint }).coins;
}

describe('word-search and sentence-builder reward', () => {
  for (const item of [search, builder]) {
    it(`${item.kind}: full coins only with no miss and no help`, () => {
      expect(coins(item, 0, 0)).toBe(5);
      expect(coins(item, 1, 0)).toBe(2);
      expect(coins(item, 2, 0)).toBe(0);
      expect(coins(item, 0, 1)).toBe(2);
      expect(coins(item, 0, 2)).toBe(0);
      expect(coins(item, 1, 1)).toBe(0);
      expect(coins(item, 0, 0, false)).toBe(0);
    });
  }

  it('both keep the hint, three tries and no automatic help', () => {
    for (const item of [search, builder]) {
      expect(kindTraits(item.kind).anyMissPaysNothing).toBe(false);
      expect(kindTraits(item.kind).revealAfterMisses).toBe(3);
      expect(autoHelpAfterMisses(item)).toBeNull();
      expect(placedTilesForTier(item, 2)).toBe(2);
    }
  });
});

describe('word-search and sentence-builder hints say what they did', () => {
  const widget = (did: boolean) => ({ helpOnce: vi.fn(() => did) });

  it('word search: rung 1 only encourages; rung 2 lights up the first letter of a word', () => {
    const w = widget(true);
    expect(runHintStep(search, 1, w)).toEqual({ placed: false, message: 'hintEncourage' });
    expect(w.helpOnce).not.toHaveBeenCalled();
    expect(runHintStep(search, 2, w)).toEqual({ placed: true, message: 'hintFirstLetterShown' });
  });

  it('sentence builder: each rung places a card and says so', () => {
    const w = widget(true);
    expect(runHintStep(builder, 1, w)).toEqual({ placed: true, message: 'hintCardPlaced' });
    expect(runHintStep(builder, 2, w)).toEqual({ placed: true, message: 'hintCardPlacedAgain' });
  });

  it('sentence builder: a hint that places nothing is not counted', () => {
    expect(runHintStep(builder, 1, widget(false))).toEqual({
      placed: false,
      message: 'hintTilesInPlace',
    });
  });
});

describe('word-search and sentence-builder text', () => {
  it('word search has a speaker per picture, not the run speaker', () => {
    expect(kindTraits('word-search').speakPrompt).toBe(false);
    expect(speakTextFor(search)).toBe('pen, kite');
    expect(glossesFor(search).map((g) => g.word)).toEqual(['pen', 'kite']);
  });

  it('the sentence builder has no run speaker (it would read the answer); its words gloss', () => {
    expect(kindTraits('sentence-builder').speakPrompt).toBe(false);
    expect(speakTextFor(builder)).toBe('I fly my kite.');
    expect(glossesFor(builder).map((g) => g.word)).toEqual(expect.arrayContaining(['fly', 'kite']));
  });
});
