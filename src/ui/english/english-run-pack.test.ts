import { describe, expect, it } from 'vitest';
import { ENGLISH_BOOKS } from '../../english/english-books';
import type { EnglishItem, EnglishPack } from '../../english/english-types';
import type { PackPartFetch } from '../../english/pack/fetch-all-pack-images';
import type { EnglishPackFetchResult } from '../../english/pack/pack-client';
import { createMemoryPackStore } from '../../english/pack/pack-storage';
import { createEnglishRunPack } from './english-run-pack';

const DATA = 'data:image/svg+xml,zib';
const book = { ...ENGLISH_BOOKS.cec, stages: 3 };
const listen = (word: string): EnglishItem => ({
  kind: 'listen-pick-picture',
  skillId: 'en-words-a-d',
  source: 'pack',
  word,
  choices: [
    { word, picture: `img:cec-2-${word}` },
    { word: 'qux', picture: '🐦' },
  ],
});
const itemsPack = (words: string[]): EnglishPack => ({ version: 1, items: words.map(listen) });

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
const settle = async () => {
  for (let i = 0; i < 20; i++) await flush();
};

function setup(answer: (part: string, stage?: number) => ReturnType<PackPartFetch>) {
  const store = createMemoryPackStore();
  const calls: { part?: string; stage?: number }[] = [];
  const gates: (() => void)[] = [];
  let hold = false;
  const fetchPart: PackPartFetch = async (_p, options) => {
    calls.push({ part: options.part, stage: options.stage });
    if (hold && options.part === 'images') await new Promise<void>((r) => gates.push(r));
    return answer(options.part ?? 'items', options.stage);
  };
  const root = { dataset: {} as Record<string, string> } as unknown as HTMLElement;
  const create = () =>
    createEnglishRunPack(book, 1, root, { fetchPart, openStore: async () => store });
  return {
    store,
    calls,
    root,
    create,
    holdImages: () => {
      hold = true;
    },
    release: () => {
      for (const g of gates.splice(0)) g();
    },
  };
}

const imagesFor = (stage?: number): EnglishPackFetchResult => {
  const images: Record<string, string> =
    stage === 2 ? { 'cec-2-zib': DATA, 'cec-2-wug': DATA } : {};
  return { ok: true, pack: { version: 1, items: [], images } };
};
const picture = (item: EnglishItem | undefined) =>
  item?.kind === 'listen-pick-picture' ? item.choices[0]?.picture : undefined;

describe('createEnglishRunPack', () => {
  it('unlock joins the items, then every stage image resolves them and is stored', async () => {
    const t = setup((part, stage) =>
      part === 'items'
        ? Promise.resolve({ ok: true, pack: itemsPack(['zib']) })
        : Promise.resolve(imagesFor(stage)),
    );
    const pack = t.create();
    await settle();
    const result = await pack.unlock('pw');
    if (!result.ok) throw new Error('unlock failed');
    pack.onUnlocked(result.pack);
    expect(picture(pack.items()[0])).not.toBe(DATA);
    await settle();
    expect(t.calls.filter((c) => c.part === 'images').map((c) => c.stage)).toEqual([1, 2, 3]);
    expect(picture(pack.items()[0])).toBe(DATA);
    expect(picture(pack.refItems()[0])).toBe('img:cec-2-zib');
    expect((await t.store.load())?.pack.images).toEqual({ 'cec-2-zib': DATA, 'cec-2-wug': DATA });
    expect(t.root.dataset.packImages).toBe('loaded');
  });

  it('pictures reach every joined range: a stored pack and a later unlock', async () => {
    const t = setup((part, stage) =>
      part === 'items'
        ? Promise.resolve({ ok: true, pack: itemsPack(['wug']) })
        : Promise.resolve(imagesFor(stage)),
    );
    await t.store.save('pw', itemsPack(['zib']));
    t.holdImages();
    const pack = t.create();
    await settle();
    expect(pack.items()).toHaveLength(1);
    const result = await pack.unlock('pw');
    if (!result.ok) throw new Error('unlock failed');
    pack.onUnlocked(result.pack);
    for (let i = 0; i < 6; i++) {
      t.release();
      await settle();
    }
    expect(pack.items().map(picture)).toEqual([DATA, DATA]);
    expect((await t.store.load())?.pack.items.map((i) => (i as { word: string }).word)).toEqual([
      'wug',
    ]);
  });

  it('a wrong passphrase during a walk clears it and the walk saves nothing', async () => {
    const t = setup((part) =>
      part === 'items'
        ? Promise.resolve({ ok: false, error: 'bad-passphrase' })
        : Promise.resolve(imagesFor(2)),
    );
    await t.store.save('old', itemsPack(['zib']));
    t.holdImages();
    const pack = t.create();
    await settle();
    expect(await pack.unlock('typo')).toEqual({ ok: false, error: 'bad-passphrase' });
    for (let i = 0; i < 4; i++) {
      t.release();
      await settle();
    }
    const stored = await t.store.load();
    expect(stored?.passphrase).toBe('');
    expect(stored?.pack.images).toBeUndefined();
  });

  it('a new unlock keeps the stored pictures until its own walk finishes', async () => {
    const t = setup((part) =>
      part === 'items'
        ? Promise.resolve({ ok: true, pack: itemsPack(['zib']) })
        : Promise.resolve({ ok: false, error: 'offline' }),
    );
    await t.store.save('pw', { ...itemsPack(['zib']), images: { 'cec-2-zib': DATA } });
    const pack = t.create();
    await settle();
    t.holdImages();
    const result = await pack.unlock('pw2');
    if (!result.ok) throw new Error('unlock failed');
    pack.onUnlocked(result.pack);
    await settle();
    expect((await t.store.load())?.pack.images).toEqual({ 'cec-2-zib': DATA });
    for (let i = 0; i < 4; i++) {
      t.release();
      await settle();
    }
    const stored = await t.store.load();
    expect(stored?.passphrase).toBe('pw2');
    expect(stored?.pack.images).toEqual({ 'cec-2-zib': DATA });
    expect(stored?.missingImageStages).toEqual([1, 2, 3]);
    expect(pack.items().map(picture)).toEqual([DATA, DATA]);
  });
});
