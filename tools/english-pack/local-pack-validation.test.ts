import { describe, expect, it } from 'vitest';
import { ENGLISH_BOOKS } from '../../src/english/english-books';
import { buildDummyPack } from './dummy-pack';
import { MAX_RESPONSE_BYTES, validateLocalPack } from './local-pack-validation';

const item = {
  kind: 'order-words',
  skillId: 'en-alphabet-order',
  source: 'pack',
  words: ['own', 'placeholder'],
};
const pack = (stages: Record<string, unknown>, book = 'cec') => ({ version: 1, book, stages });

describe('validateLocalPack', () => {
  it('accepts the dummy pack of each book, covering the four expansion kinds', () => {
    const kinds = new Set<string>();
    for (const book of ['cec', 'look', 'look-wb'] as const) {
      const dummy = buildDummyPack(book);
      expect(validateLocalPack(dummy, book)).toEqual([]);
      expect(Object.keys(dummy.stages)).toContain(String(ENGLISH_BOOKS[book].stages));
      for (const s of Object.values(dummy.stages))
        for (const i of s.items) kinds.add((i as { kind: string }).kind);
    }
    for (const k of [
      'trace-letter',
      'same-initial-sound',
      'listen-choose-sentence',
      'read-and-answer',
    ])
      expect(kinds).toContain(k);
  });

  it('rejects a wrong version, a book mismatch or a missing stages map', () => {
    expect(
      validateLocalPack({ ...pack({ '1': { items: [item] } }), version: 2 }, 'cec'),
    ).not.toEqual([]);
    expect(validateLocalPack(pack({ '1': { items: [item] } }), 'look')).not.toEqual([]);
    expect(validateLocalPack({ version: 1, book: 'cec' }, 'cec')).not.toEqual([]);
  });

  it('rejects stage keys outside 1..book.stages', () => {
    const over = String(ENGLISH_BOOKS.cec.stages + 1);
    for (const key of ['0', over, '1.5', 'x'])
      expect(validateLocalPack(pack({ [key]: { items: [item] } }), 'cec'), key).not.toEqual([]);
  });

  it('rejects an invalid item, an own item, or a non-string image', () => {
    expect(validateLocalPack(pack({ '1': { items: [{ kind: 'nope' }] } }), 'cec')).not.toEqual([]);
    const own = { ...item, source: 'own' };
    expect(validateLocalPack(pack({ '1': { items: [own] } }), 'cec')).not.toEqual([]);
    const badImg = { items: [item], images: { a: 1 } };
    expect(validateLocalPack(pack({ '1': badImg }), 'cec')).not.toEqual([]);
  });

  it('rejects a stage image part of 4.5 MB or more', () => {
    const big = 'A'.repeat(MAX_RESPONSE_BYTES);
    const errors = validateLocalPack(pack({ '3': { items: [item], images: { big } } }), 'cec');
    expect(errors.join('\n')).toMatch(/stage 3 images/);
    const ok = 'A'.repeat(MAX_RESPONSE_BYTES - 1000);
    expect(validateLocalPack(pack({ '3': { items: [item], images: { ok } } }), 'cec')).toEqual([]);
  });
});
