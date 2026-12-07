import { describe, expect, it } from 'vitest';
import type { EnglishPackFetchResult } from '../../english/pack/pack-client';
import { DATA, imagesFor, itemsPack, settle, setupRunPack } from './english-run-pack-test-setup';

const stageImage = (stage?: number): EnglishPackFetchResult => ({
  ok: true,
  pack: { version: 1, items: [], images: { [`cec-${stage}-zib`]: DATA } },
});

describe('createEnglishRunPack image walk', () => {
  it('saves its progress every few stages, merged with what the store already holds', async () => {
    const t = setupRunPack(
      (part, stage) =>
        part === 'items'
          ? Promise.resolve({ ok: true, pack: itemsPack(['zib']) })
          : Promise.resolve(stageImage(stage)),
      12,
    );
    await t.store.save('pw', { ...itemsPack(['zib']), images: { kept: DATA } });
    t.holdImages();
    const pack = t.create();
    await settle();
    const result = await pack.unlock('pw');
    if (!result.ok) throw new Error('unlock failed');
    pack.onUnlocked(result.pack);
    await t.release(5);
    const midway = await t.store.load();
    expect(Object.keys(midway?.pack.images ?? {}).sort()).toEqual(
      ['cec-1-zib', 'cec-2-zib', 'cec-3-zib', 'cec-4-zib', 'cec-5-zib', 'kept'].sort(),
    );
    expect(midway?.missingImageStages).toEqual([6, 7, 8, 9, 10, 11, 12]);
  });

  it('stops when the run ends; the next run asks only what is still missing', async () => {
    const t = setupRunPack(
      (part, stage) =>
        part === 'items'
          ? Promise.resolve({ ok: true, pack: itemsPack(['zib']) })
          : Promise.resolve(stageImage(stage)),
      12,
    );
    t.holdImages();
    const first = t.create();
    await settle();
    const result = await first.unlock('pw');
    if (!result.ok) throw new Error('unlock failed');
    first.onUnlocked(result.pack);
    await t.release(5);
    first.dispose();
    await t.release(10);
    expect(t.imageStages()).toEqual([1, 2, 3, 4, 5, 6]);
    const second = t.create(t.newRoot());
    await settle();
    await t.release(10);
    expect(t.imageStages()).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect((await t.store.load())?.missingImageStages).toBeUndefined();
    expect(Object.keys((await t.store.load())?.pack.images ?? {})).toHaveLength(12);
    second.dispose();
  });

  it('a second run does not start a walk while one is running for the same book', async () => {
    const t = setupRunPack((part, stage) =>
      part === 'items'
        ? Promise.resolve({ ok: true, pack: itemsPack(['zib']) })
        : Promise.resolve(imagesFor(stage)),
    );
    await t.store.save('pw', itemsPack(['zib']));
    t.holdImages();
    const first = t.create();
    await settle();
    const second = t.create(t.newRoot());
    await settle();
    await t.release(4);
    expect(t.imageStages()).toEqual([1, 2, 3]);
    first.dispose();
    second.dispose();
  });

  it('a run ending mid-step saves what it fetched; the rest stays missing', async () => {
    const t = setupRunPack(
      (part, stage) =>
        part === 'items'
          ? Promise.resolve({ ok: true, pack: itemsPack(['zib']) })
          : Promise.resolve(stageImage(stage)),
      12,
    );
    await t.store.save('pw', itemsPack(['zib']));
    t.holdImages();
    const first = t.create();
    await settle();
    await t.release(3);
    first.dispose();
    await t.release(3);
    expect(t.imageStages()).toEqual([1, 2, 3, 4]);
    const stored = await t.store.load();
    expect(Object.keys(stored?.pack.images ?? {}).sort()).toEqual(
      ['cec-1-zib', 'cec-2-zib', 'cec-3-zib', 'cec-4-zib'].sort(),
    );
    expect(stored?.missingImageStages).toEqual([5, 6, 7, 8, 9, 10, 11, 12]);
  });

  it('play again while a request is still in flight: the new run gets its own walk', async () => {
    const t = setupRunPack(
      (part, stage) =>
        part === 'items'
          ? Promise.resolve({ ok: true, pack: itemsPack(['zib']) })
          : Promise.resolve(stageImage(stage)),
      12,
    );
    await t.store.save('pw', itemsPack(['zib']));
    t.holdImages();
    const first = t.create();
    await settle();
    await t.release(2);
    first.dispose();
    const secondRoot = t.newRoot();
    const second = t.create(secondRoot);
    await settle();
    await t.release(15);
    expect(secondRoot.dataset.packImages).toBe('loaded');
    expect(Object.keys((await t.store.load())?.pack.images ?? {})).toHaveLength(12);
    expect((await t.store.load())?.missingImageStages).toBeUndefined();
    second.dispose();
  });

  it('a successful unlock outranks a step the stored walk finishes before it joins', async () => {
    const t = setupRunPack((part, stage) =>
      part === 'items'
        ? Promise.resolve({ ok: true, pack: itemsPack(['wug']) })
        : Promise.resolve(imagesFor(stage)),
    );
    await t.store.save('old', itemsPack(['zib']));
    t.holdImages();
    const pack = t.create();
    await settle();
    const result = await pack.unlock('new');
    if (!result.ok) throw new Error('unlock failed');
    await t.release(4);
    const stored = await t.store.load();
    expect(stored?.passphrase).toBe('new');
    expect(stored?.pack.items.map((i) => (i as { word: string }).word)).toEqual(['wug']);
    pack.dispose();
  });
});
