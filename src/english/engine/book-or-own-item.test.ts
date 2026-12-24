// Which item fills a round when the book has one for it: the book's item of this stage while the
// child has not met it, then what the child has not met at all, then what was met longest ago.
import { describe, expect, it, vi } from 'vitest';
import { mulberry32 } from '../../learning/seeded-rng';
import { unitForSkill } from '../content/units';
import type { EnglishItem } from '../english-types';
import { bookOrOwnItem } from './book-or-own-item';
import { englishItemFingerprint } from './english-item-fingerprint';
import type { FreshEnglishItem } from './fresh-english-item';
import { generateItem } from './item-generators';

const letterPick = (seed: number): EnglishItem =>
  generateItem(
    'en-letters-a-d',
    'letter-pick',
    1,
    unitForSkill('en-letters-a-d'),
    mulberry32(seed),
  );
const book = letterPick(11);
const own = letterPick(23);
const BOOK = englishItemFingerprint(book);
const OWN = englishItemFingerprint(own);
const OTHER = 77;

/** A run of stage 5 whose round is offered the book's item of `bookStage`. */
function choose(bookStage: number, seen: readonly number[], packIndex = 0) {
  const drawOwn = vi.fn((): FreshEnglishItem => ({ item: own, fingerprint: OWN }));
  const gate = { stage: 5, itemStages: [bookStage] };
  const chosen = bookOrOwnItem([book], packIndex, gate, seen, drawOwn);
  return { from: chosen.own === null ? 'book' : 'own', drawn: drawOwn.mock.calls.length, chosen };
}

describe('bookOrOwnItem', () => {
  it('the two items of this file differ', () => {
    expect(BOOK).not.toBe(OWN);
  });

  it('plays its own item when the book has none for the round', () => {
    const { from, chosen } = choose(5, [], -1);
    expect(from).toBe('own');
    expect(chosen).toEqual({ packIndex: -1, own: { item: own, fingerprint: OWN } });
  });

  it("starts with the book's item of this stage, without drawing another", () => {
    const { from, drawn, chosen } = choose(5, [OTHER]);
    expect(from).toBe('book');
    expect(chosen.packIndex).toBe(0);
    expect(drawn).toBe(0);
  });

  it("asks something new once the child has met the book's item", () => {
    expect(choose(5, [BOOK]).from).toBe('own');
  });

  it("asks something new before an earlier stage's book item", () => {
    expect(choose(4, []).from).toBe('own');
  });

  it("plays an earlier stage's book item when the own one was met", () => {
    expect(choose(4, [OWN]).from).toBe('book');
  });

  it('repeats the one met longest ago when both were met', () => {
    expect(choose(5, [BOOK, OTHER, OWN]).from).toBe('book');
    expect(choose(5, [OWN, OTHER, BOOK]).from).toBe('own');
    // Met twice: the last time counts.
    expect(choose(5, [BOOK, OWN, BOOK]).from).toBe('own');
  });

  it('keeps the value check of the book: its scenes are drawn anew every time', () => {
    const scenes = { kind: 'value-check', skillId: 'en-lwb-value-check' } as unknown as EnglishItem;
    const drawOwn = vi.fn((): FreshEnglishItem => ({ item: own, fingerprint: OWN }));
    const met = [englishItemFingerprint(scenes)];
    const chosen = bookOrOwnItem([scenes], 0, { stage: 5, itemStages: [5] }, met, drawOwn);
    expect(chosen).toEqual({ packIndex: 0, own: null });
    expect(drawOwn).not.toHaveBeenCalled();
  });
});
