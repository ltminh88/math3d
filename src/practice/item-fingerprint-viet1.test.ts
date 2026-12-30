// The fingerprint of a Vietnamese card question: the same sentence dealt twice with its
// cards lying elsewhere is the same question, so it cannot come back in the next run
// wearing a new shuffle. Only the right order of the cards counts, and for a matching
// question only the pairs. A maths card question keeps its signature character for
// character, shuffle and all, as the older tests pin it.
import { describe, expect, it } from 'vitest';
import type { PromptRef, ReasoningItem } from '../reasoning/reasoning-types';
import { itemFingerprint, itemSignature } from './item-fingerprint';

const card = (word: string): PromptRef => ({ key: 'word', params: { word } });

const orderItem = (skillId: string, tiles: string[], answer: number[]): ReasoningItem => ({
  skillId,
  tier: 2,
  story: { key: 'order' },
  steps: [{ kind: 'order', prompt: { key: '' }, tiles: tiles.map(card), answer }],
  work: [],
});

const matchItem = (left: string[], right: string[], pairs: number[]): ReasoningItem => ({
  skillId: 'viet1-stage2',
  tier: 1,
  story: { key: 'match' },
  steps: [
    {
      kind: 'match',
      prompt: { key: '' },
      left: left.map(card),
      right: right.map((word) => ({ label: card(word) })),
      pairs,
    },
  ],
  work: [],
});

describe('the fingerprint of a Vietnamese card question', () => {
  it('is the same for one sentence dealt with its cards lying elsewhere', () => {
    const first = orderItem('viet1-stage4', ['bé', 'vẽ', 'nhà'], [0, 1, 2]);
    const again = orderItem('viet1-stage4', ['nhà', 'bé', 'vẽ'], [1, 2, 0]);
    expect(itemSignature(again)).toBe(itemSignature(first));
    expect(itemFingerprint(again)).toBe(itemFingerprint(first));
  });

  it('differs for another sentence, and for the same cards in another right order', () => {
    const first = orderItem('viet1-stage4', ['bé', 'vẽ', 'nhà'], [0, 1, 2]);
    const other = orderItem('viet1-stage4', ['bé', 'vẽ', 'cá'], [0, 1, 2]);
    const reordered = orderItem('viet1-stage4', ['bé', 'vẽ', 'nhà'], [2, 1, 0]);
    expect(itemSignature(other)).not.toBe(itemSignature(first));
    expect(itemSignature(reordered)).not.toBe(itemSignature(first));
  });

  it('counts only the pairs of a matching question, not where they lie', () => {
    const first = matchItem(['cá', 'lá', 'bà'], ['🐟', '🍃', '👵'], [0, 1, 2]);
    const again = matchItem(['lá', 'bà', 'cá'], ['👵', '🐟', '🍃'], [2, 0, 1]);
    const other = matchItem(['cá', 'lá', 'bà'], ['🐟', '🍃', '👴'], [0, 1, 2]);
    expect(itemSignature(again)).toBe(itemSignature(first));
    expect(itemSignature(other)).not.toBe(itemSignature(first));
  });

  it('leaves a maths card question exactly as it was, shuffle and all', () => {
    const maths = orderItem('g1-order-numbers', ['3', '1', '2'], [1, 2, 0]);
    expect(itemSignature(maths)).toBe(
      'g1-order-numbers|t2|order()|o:()|word(word=3)+word(word=1)+word(word=2)=1,2,0',
    );
  });
});
