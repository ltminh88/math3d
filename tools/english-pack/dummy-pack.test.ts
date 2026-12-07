import { describe, expect, it } from 'vitest';
import type { EnglishPack } from '../../src/english/english-types';
import { resolvePackImages } from '../../src/english/pack/resolve-pack-images';
import { buildDummyPack } from './dummy-pack';

const collectPictureRefs = (value: unknown): string[] => {
  if (typeof value === 'string') return value.startsWith('img:') ? [value] : [];
  if (typeof value !== 'object' || value === null) return [];
  return Object.values(value).flatMap(collectPictureRefs);
};

const BOOKS = ['cec', 'look', 'look-wb'] as const;

describe('buildDummyPack pictures', () => {
  it('names every card picture by img:<book>-<stage>-<slug>, held by that stage', () => {
    for (const book of BOOKS) {
      for (const [stage, source] of Object.entries(buildDummyPack(book).stages)) {
        const refs = collectPictureRefs(source.items);
        expect(refs.length, `${book} ${stage}`).toBeGreaterThan(0);
        for (const ref of refs) {
          expect(ref.startsWith(`img:${book}-${stage}-`), ref).toBe(true);
          expect(Object.keys(source.images ?? {})).toContain(ref.slice(4));
        }
      }
    }
  });

  it('keeps image keys unique across the whole book', () => {
    for (const book of BOOKS) {
      const keys = Object.values(buildDummyPack(book).stages).flatMap((s) =>
        Object.keys(s.images ?? {}),
      );
      expect(new Set(keys).size).toBe(keys.length);
    }
  });

  it('resolves to the pack data images once every stage image part is merged', () => {
    const dummy = buildDummyPack('look-wb');
    const stages = Object.values(dummy.stages);
    const pack: EnglishPack = {
      version: 1,
      book: 'look-wb',
      items: stages.flatMap((s) => s.items) as EnglishPack['items'],
      images: Object.assign({}, ...stages.map((s) => s.images)),
    };
    const resolved = resolvePackImages(pack, () => null);
    expect(collectPictureRefs(resolved)).toEqual([]);
    expect(resolved.some((i) => i.kind === 'sentence-builder')).toBe(true);
    expect(JSON.stringify(resolved)).toContain('data:image/svg+xml');
  });
});
