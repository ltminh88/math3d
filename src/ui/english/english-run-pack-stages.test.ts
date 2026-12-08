import { describe, expect, it } from 'vitest';
import type { EnglishPack } from '../../english/english-types';
import { imagesFor, itemsPack, settle, setupRunPack } from './english-run-pack-test-setup';

const staged = (words: string[], itemStages: number[]): EnglishPack => ({
  ...itemsPack(words),
  itemStages,
});
const wordsOf = (pack: { refItems(): unknown[] }) =>
  pack.refItems().map((i) => (i as { word: string }).word);

describe('createEnglishRunPack item stages', () => {
  it('keeps each joined item stage, index for index, from an unlock', async () => {
    const t = setupRunPack((part, stage) =>
      part === 'items'
        ? Promise.resolve({ ok: true, pack: staged(['zib', 'wug'], [2, 3]) })
        : Promise.resolve(imagesFor(stage)),
    );
    const pack = t.create();
    await settle();
    const result = await pack.unlock('pw');
    if (!result.ok) throw new Error('unlock failed');
    pack.onUnlocked(result.pack);
    expect(wordsOf(pack)).toEqual(['zib', 'wug']);
    expect(pack.itemStages()).toEqual([2, 3]);
    await settle();
    expect((await t.store.load())?.pack.itemStages).toEqual([2, 3]);
  });

  it('a stored pack keeps its stages; a stored pack without them has none', async () => {
    const t = setupRunPack(() => Promise.resolve(imagesFor()));
    await t.store.save('', staged(['zib'], [3]));
    const pack = t.create();
    await settle();
    expect(pack.itemStages()).toEqual([3]);
    await t.store.save('', itemsPack(['wug']));
    const old = t.create(t.newRoot());
    await settle();
    expect(wordsOf(old)).toEqual(['wug']);
    expect(old.itemStages()).toEqual([undefined]);
  });

  it('an unlock gives stages to stored items that had none, keeping their indexes', async () => {
    const t = setupRunPack((part, stage) =>
      part === 'items'
        ? Promise.resolve({ ok: true, pack: staged(['wug', 'zib', 'tib'], [1, 2, 4]) })
        : Promise.resolve(imagesFor(stage)),
    );
    await t.store.save('', itemsPack(['zib', 'mox']));
    const pack = t.create();
    await settle();
    const result = await pack.unlock('pw');
    if (!result.ok) throw new Error('unlock failed');
    pack.onUnlocked(result.pack);
    expect(wordsOf(pack)).toEqual(['zib', 'mox', 'wug', 'tib']);
    expect(pack.itemStages()).toEqual([2, undefined, 1, 4]);
  });
});
