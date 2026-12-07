import { describe, expect, it } from 'vitest';
import {
  DATA,
  imagesFor,
  itemsPack,
  picture,
  settle,
  setupRunPack,
} from './english-run-pack-test-setup';

const itemsOk = (words: string[]) => Promise.resolve({ ok: true as const, pack: itemsPack(words) });

describe('createEnglishRunPack', () => {
  it('unlock joins the items, then every stage image resolves them and is stored', async () => {
    const t = setupRunPack((part, stage) =>
      part === 'items' ? itemsOk(['zib']) : Promise.resolve(imagesFor(stage)),
    );
    const pack = t.create();
    await settle();
    const result = await pack.unlock('pw');
    if (!result.ok) throw new Error('unlock failed');
    pack.onUnlocked(result.pack);
    expect(picture(pack.items()[0])).not.toBe(DATA);
    await settle();
    expect(t.imageStages()).toEqual([1, 2, 3]);
    expect(picture(pack.items()[0])).toBe(DATA);
    expect(picture(pack.refItems()[0])).toBe('img:cec-2-zib');
    expect((await t.store.load())?.pack.images).toEqual({ 'cec-2-zib': DATA, 'cec-2-wug': DATA });
    expect((await t.store.load())?.missingImageStages).toBeUndefined();
    expect(t.root.dataset.packImages).toBe('loaded');
  });

  it('pictures reach every joined range: a stored pack and a later unlock', async () => {
    const t = setupRunPack((part, stage) =>
      part === 'items' ? itemsOk(['wug']) : Promise.resolve(imagesFor(stage)),
    );
    await t.store.save('pw', itemsPack(['zib']));
    t.holdImages();
    const pack = t.create();
    await settle();
    expect(pack.items()).toHaveLength(1);
    const result = await pack.unlock('pw');
    if (!result.ok) throw new Error('unlock failed');
    pack.onUnlocked(result.pack);
    await t.release(6);
    expect(pack.items().map(picture)).toEqual([DATA, DATA]);
    const stored = await t.store.load();
    expect(stored?.pack.items.map((i) => (i as { word: string }).word)).toEqual(['wug']);
  });

  it('an unlock in the same run joins only the items not joined yet', async () => {
    const t = setupRunPack((part, stage) =>
      part === 'items' ? itemsOk(['zib', 'wug']) : Promise.resolve(imagesFor(stage)),
    );
    await t.store.save('pw', itemsPack(['zib']));
    const pack = t.create();
    await settle();
    const result = await pack.unlock('pw');
    if (!result.ok) throw new Error('unlock failed');
    pack.onUnlocked(result.pack);
    await settle();
    expect(pack.refItems().map((i) => (i as { word: string }).word)).toEqual(['zib', 'wug']);
    expect(pack.items()).toHaveLength(2);
  });

  it('a wrong passphrase during a walk clears it and the walk saves nothing', async () => {
    const t = setupRunPack((part) =>
      part === 'items'
        ? Promise.resolve({ ok: false, error: 'bad-passphrase' })
        : Promise.resolve(imagesFor(2)),
    );
    await t.store.save('old', itemsPack(['zib']));
    t.holdImages();
    const pack = t.create();
    await settle();
    expect(await pack.unlock('typo')).toEqual({ ok: false, error: 'bad-passphrase' });
    await t.release(4);
    const stored = await t.store.load();
    expect(stored?.passphrase).toBe('');
    expect(stored?.pack.images).toBeUndefined();
  });

  it('a wrong passphrase while the stored pack still loads: no walk, the passphrase stays cleared', async () => {
    const t = setupRunPack((part, stage) =>
      part === 'items'
        ? Promise.resolve({ ok: false, error: 'bad-passphrase' })
        : Promise.resolve(imagesFor(stage)),
    );
    await t.store.save('old', itemsPack(['zib']));
    t.holdStoreOpen();
    const pack = t.create();
    await settle();
    expect(await pack.unlock('typo')).toEqual({ ok: false, error: 'bad-passphrase' });
    t.openStoreNow();
    await settle();
    expect(t.imageStages()).toEqual([]);
    expect((await t.store.load())?.passphrase).toBe('');
    expect(pack.items()).toHaveLength(1);
  });

  it('a new unlock keeps the stored pictures until its own walk finishes', async () => {
    const t = setupRunPack((part) =>
      part === 'items' ? itemsOk(['zib']) : Promise.resolve({ ok: false, error: 'offline' }),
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
    await t.release(4);
    const stored = await t.store.load();
    expect(stored?.passphrase).toBe('pw2');
    expect(stored?.pack.images).toEqual({ 'cec-2-zib': DATA });
    expect(stored?.missingImageStages).toEqual([1, 2, 3]);
    expect(pack.items().map(picture)).toEqual([DATA]);
  });
});
