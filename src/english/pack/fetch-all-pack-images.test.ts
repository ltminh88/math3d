import { describe, expect, it } from 'vitest';
import type { EnglishPack } from '../english-types';
import {
  allStages,
  fetchAllPackImages,
  type PackPartFetch,
  stagesNeedingImages,
  withPackImages,
} from './fetch-all-pack-images';
import type { EnglishPackFetchResult } from './pack-client';

const DATA = (n: number) => `data:image/jpeg;base64,QUJD${n}`;
const imagesPack = (images: Record<string, string>): EnglishPackFetchResult => ({
  ok: true,
  pack: { version: 1, book: 'look', items: [], images },
});

function fakeFetch(answers: Record<number, EnglishPackFetchResult>) {
  const calls: { passphrase: string; part?: string; stage?: number; book?: string }[] = [];
  const fetchPart: PackPartFetch = async (passphrase, options) => {
    calls.push({ passphrase, ...options });
    return answers[options.stage ?? 0] ?? { ok: false, error: 'offline' };
  };
  return { calls, fetchPart };
}

describe('fetchAllPackImages', () => {
  it('asks the images part of every stage in order and merges the maps', async () => {
    const { calls, fetchPart } = fakeFetch({
      1: imagesPack({ 'look-1-zib': DATA(1) }),
      2: imagesPack({ 'look-2-wug': DATA(2), 'look-2-tib': DATA(3) }),
      3: imagesPack({}),
    });
    const result = await fetchAllPackImages('pw', 'look', [1, 2, 3], fetchPart);
    expect(calls).toEqual(
      [1, 2, 3].map((stage) => ({ passphrase: 'pw', part: 'images', stage, book: 'look' })),
    );
    expect(result).toEqual({
      images: { 'look-1-zib': DATA(1), 'look-2-wug': DATA(2), 'look-2-tib': DATA(3) },
      missingStages: [],
      badPassphrase: false,
      stopped: false,
    });
  });

  it('skips a stage that fails or times out and still loads the rest', async () => {
    const { fetchPart } = fakeFetch({
      1: { ok: false, error: 'offline' },
      2: imagesPack({ 'look-2-wug': DATA(2) }),
      3: { ok: false, error: 'malformed' },
      4: { ok: false, error: 'pack-unavailable' },
    });
    const result = await fetchAllPackImages('pw', 'look', [1, 2, 3, 4], fetchPart);
    expect(result.images).toEqual({ 'look-2-wug': DATA(2) });
    expect(result.missingStages).toEqual([1, 3, 4]);
    expect(result.badPassphrase).toBe(false);
  });

  it('gives up after 3 failed stages in a row (offline, rate limit): the rest is missing', async () => {
    const { calls, fetchPart } = fakeFetch({
      1: imagesPack({ 'look-1-zib': DATA(1) }),
      5: imagesPack({ 'look-5-wug': DATA(5) }),
    });
    const result = await fetchAllPackImages('pw', 'look', [1, 2, 3, 4, 5, 6], fetchPart);
    expect(calls.map((c) => c.stage)).toEqual([1, 2, 3, 4]);
    expect(result).toEqual({
      images: { 'look-1-zib': DATA(1) },
      missingStages: [2, 3, 4, 5, 6],
      badPassphrase: false,
      stopped: true,
    });
  });

  it('a thrown fetch counts as a missing stage', async () => {
    const fetchPart: PackPartFetch = async (_p, { stage }) => {
      if (stage === 1) throw new Error('boom');
      return imagesPack({ 'look-2-wug': DATA(2) });
    };
    const result = await fetchAllPackImages('pw', 'look', [1, 2], fetchPart);
    expect(result).toEqual({
      images: { 'look-2-wug': DATA(2) },
      missingStages: [1],
      badPassphrase: false,
      stopped: false,
    });
  });

  it('stops at a wrong passphrase: every stage from there is missing', async () => {
    const { calls, fetchPart } = fakeFetch({
      1: imagesPack({ 'look-1-zib': DATA(1) }),
      2: { ok: false, error: 'bad-passphrase' },
      3: imagesPack({ 'look-3-wug': DATA(3) }),
    });
    const result = await fetchAllPackImages('pw', 'look', [1, 2, 3], fetchPart);
    expect(calls).toHaveLength(2);
    expect(result).toEqual({
      images: { 'look-1-zib': DATA(1) },
      missingStages: [2, 3],
      badPassphrase: true,
      stopped: true,
    });
  });

  it('keeps only data images and never touches the prototype', async () => {
    const images = JSON.parse(
      `{"ok":"${DATA(1)}","url":"https://example.com/x.png","__proto__":"${DATA(2)}","n":"img:x"}`,
    );
    const { fetchPart } = fakeFetch({ 1: imagesPack(images) });
    const result = await fetchAllPackImages('pw', 'look', [1], fetchPart);
    expect(Object.keys(result.images).sort()).toEqual(['__proto__', 'ok']);
    expect(Object.getPrototypeOf(result.images)).toBe(Object.prototype);
    expect(Object.hasOwn(result.images, '__proto__')).toBe(true);
  });

  it('a key repeated in a later stage keeps the first stage image', async () => {
    const { fetchPart } = fakeFetch({
      1: imagesPack({ 'look-x': DATA(1) }),
      2: imagesPack({ 'look-x': DATA(2) }),
    });
    expect((await fetchAllPackImages('pw', 'look', [1, 2], fetchPart)).images).toEqual({
      'look-x': DATA(1),
    });
  });

  it('no stages: no request', async () => {
    const { calls, fetchPart } = fakeFetch({});
    expect(await fetchAllPackImages('pw', 'cec', [], fetchPart)).toEqual({
      images: {},
      missingStages: [],
      badPassphrase: false,
      stopped: false,
    });
    expect(calls).toEqual([]);
  });

  it('stops before the next stage once asked to: the rest is missing', async () => {
    const { calls, fetchPart } = fakeFetch({
      1: imagesPack({ 'look-1-zib': DATA(1) }),
      2: imagesPack({ 'look-2-wug': DATA(2) }),
    });
    const result = await fetchAllPackImages(
      'pw',
      'look',
      [1, 2, 3],
      fetchPart,
      () => calls.length >= 1,
    );
    expect(calls.map((c) => c.stage)).toEqual([1]);
    expect(result).toEqual({
      images: { 'look-1-zib': DATA(1) },
      missingStages: [2, 3],
      badPassphrase: false,
      stopped: true,
    });
  });
});

describe('withPackImages', () => {
  const pack: EnglishPack = {
    version: 1,
    book: 'look',
    items: [],
    images: { a: DATA(1), b: DATA(2) },
  };

  it('adds the fetched images over the stored ones without changing the pack', () => {
    const merged = withPackImages(pack, { b: DATA(5), c: DATA(3) });
    expect(merged).toEqual({ ...pack, images: { a: DATA(1), b: DATA(5), c: DATA(3) } });
    expect(pack.images).toEqual({ a: DATA(1), b: DATA(2) });
  });

  it('works on a pack with no images yet', () => {
    expect(withPackImages({ version: 1, items: [] }, { c: DATA(3) })).toEqual({
      version: 1,
      items: [],
      images: { c: DATA(3) },
    });
  });
});

describe('stagesNeedingImages', () => {
  const pack: EnglishPack = { version: 1, items: [] };

  it('every stage of the book for a pack that never got images', () => {
    expect(allStages(3)).toEqual([1, 2, 3]);
    expect(stagesNeedingImages({ passphrase: 'pw', pack }, 3)).toEqual([1, 2, 3]);
  });

  it('only the stages missing last time, within the book', () => {
    const stored = { passphrase: 'pw', pack: { ...pack, images: {} }, missingImageStages: [2, 9] };
    expect(stagesNeedingImages(stored, 3)).toEqual([2]);
    const odd = { ...stored, missingImageStages: [1.5, '2', 3] as unknown as number[] };
    expect(stagesNeedingImages(odd, 3)).toEqual([3]);
    const notList = { ...stored, missingImageStages: 'x' as unknown as number[] };
    expect(stagesNeedingImages(notList, 3)).toEqual([]);
  });

  it('nothing once every stage loaded, or with no passphrase to ask with', () => {
    expect(stagesNeedingImages({ passphrase: 'pw', pack: { ...pack, images: {} } }, 3)).toEqual([]);
    expect(stagesNeedingImages({ passphrase: '', pack }, 3)).toEqual([]);
  });
});
