import { describe, expect, it } from 'vitest';
import type { EnglishItemKind, NumberPicturesItem } from '../../english/english-types';
import { questionReward, traceTier } from '../../learning/scoring';
import { ENGLISH_KIND_TRAITS, kindTraits } from './english-kind-traits';
import { glossesFor, speakTextFor } from './english-widget-mount';
import { numberPicturesCue } from './number-pictures-board';

const item: NumberPicturesItem = {
  kind: 'number-pictures',
  skillId: 'en-lwb-picture-order',
  source: 'own',
  lines: ['I put on my socks.', 'I put on my shoes.', 'I go to the park.'],
  pictures: ['🌳', '🧦', '👟'],
  order: [1, 2, 0],
};

/** The coins a round pays, through the same tier path the run uses. */
function coinsFor(kind: EnglishItemKind, misses: number, correct = true): number {
  const traits = kindTraits(kind);
  const tier = traceTier({
    budgetMisses: misses,
    traceMisses: 0,
    isTrace: false,
    anyMissPaysNothing: traits.anyMissPaysNothing,
    usedHint: false,
    firstTry: misses === 0,
  });
  return questionReward({ correct, ...tier, usedHint: false }).coins;
}

describe('number-pictures widget text', () => {
  it('the run speaker reads the whole story; the lines gloss their LOOK words', () => {
    expect(speakTextFor(item)).toBe('I put on my socks. I put on my shoes. I go to the park.');
    expect(kindTraits('number-pictures').speakPrompt).toBe(true);
    const words = glossesFor(item).map((g) => g.word);
    expect(words).toContain('socks');
    expect(words).toContain('shoes');
    expect(words).toContain('park');
  });
});

describe('number-pictures cue', () => {
  it('names as many numbers as the board has pictures', () => {
    expect(numberPicturesCue(3)).toMatch(/1, 2, 3\.$/);
    expect(numberPicturesCue(4)).toMatch(/1, 2, 3, 4\.$/);
  });
});

describe('number-pictures reward and reveal', () => {
  it('a fully correct first check pays the normal reward', () => {
    expect(coinsFor('number-pictures', 0)).toBe(5);
  });

  it('a wrong check, then a correct one, pays nothing; so do two wrong checks', () => {
    expect(coinsFor('number-pictures', 1)).toBe(0);
    expect(coinsFor('number-pictures', 2)).toBe(0);
    expect(coinsFor('number-pictures', 0, false)).toBe(0);
  });

  it('true-false keeps its rule; a plain kind still pays the second-try coins', () => {
    expect(coinsFor('true-false', 0)).toBe(5);
    expect(coinsFor('true-false', 1)).toBe(0);
    expect(coinsFor('fill-pattern', 1)).toBe(2);
  });

  it('offers no hint and pays nothing after a miss only on true-false and number-pictures', () => {
    for (const [kind, traits] of Object.entries(ENGLISH_KIND_TRAITS)) {
      expect(traits.anyMissPaysNothing, kind).toBe(
        kind === 'true-false' || kind === 'number-pictures',
      );
    }
  });

  it('shows the answer after 2 wrong checks on the whole-board kinds; others keep 3 tries', () => {
    for (const [kind, traits] of Object.entries(ENGLISH_KIND_TRAITS)) {
      expect(traits.revealAfterMisses, kind).toBe(
        kind === 'number-pictures' ||
          kind === 'place-sticker' ||
          kind === 'color-by-text' ||
          kind === 'case-pair' ||
          kind === 'value-check'
          ? 2
          : 3,
      );
    }
  });
});
