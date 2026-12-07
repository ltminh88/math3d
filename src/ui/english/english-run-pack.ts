// The run's book pack: the stored pack joins in the background, "Phụ huynh" unlocks it with the
// passphrase, and the book's pictures (the `images` part, one stage at a time) load after both,
// are stored with the pack and swap the `img:` references of the items already joined. The
// device store is written in the background, one write after another: on iPad WebKit an
// IndexedDB open can stall forever, and the run and the dialog must still answer.
import type { EnglishBook } from '../../english/english-books';
import type { EnglishItem, EnglishPack } from '../../english/english-types';
import {
  allStages,
  fetchAllPackImages,
  stagesNeedingImages,
  withPackImages,
} from '../../english/pack/fetch-all-pack-images';
import { fetchEnglishPack } from '../../english/pack/pack-client';
import { openPackStore, type PackStore } from '../../english/pack/pack-storage';
import { resolvePackImages } from '../../english/pack/resolve-pack-images';
import type { PackUnlockDialogOptions } from './pack-unlock-dialog';

export interface EnglishRunPack {
  /** Resolved pack items; indexes stay stable as pictures arrive. */
  items(): EnglishItem[];
  readonly unlock: PackUnlockDialogOptions['unlock'];
  readonly onUnlocked: PackUnlockDialogOptions['onUnlocked'];
}

export function createEnglishRunPack(
  book: EnglishBook,
  stage: number,
  root: HTMLElement,
): EnglishRunPack {
  const storePromise = openPackStore(book.packKey);
  let items: EnglishItem[] = [];
  let unlocked: { passphrase: string; pack: EnglishPack } | null = null;
  let generation = 0;
  let storeWrites: Promise<void> = Promise.resolve();
  const queueStoreWrite = (write: (store: PackStore) => Promise<void>): void => {
    storeWrites = storeWrites
      .then(() => storePromise)
      .then(write)
      .catch(() => {});
  };

  const join = (pack: EnglishPack, start: number, count: number): void => {
    items = [...items.slice(0, start), ...resolvePackImages(pack), ...items.slice(start + count)];
    root.dataset.packLoaded = 'true';
  };

  const loadImages = (passphrase: string, pack: EnglishPack, stages: number[], start: number) => {
    if (stages.length === 0) return;
    const mine = ++generation;
    void fetchAllPackImages(passphrase, book.id, stages).then((result) => {
      if (mine !== generation) return;
      if (result.badPassphrase) {
        queueStoreWrite((store) => store.clearPassphrase());
        return;
      }
      const withImages = withPackImages(pack, result.images);
      queueStoreWrite((store) => store.save(passphrase, withImages, result.missingStages));
      join(withImages, start, pack.items.length);
      root.dataset.packImages = result.missingStages.length === 0 ? 'loaded' : 'partial';
    });
  };

  void storePromise.then(async (store) => {
    const stored = await store.load().catch(() => null);
    if (!stored || root.dataset.packLoaded === 'true') return;
    join(stored.pack, 0, items.length);
    loadImages(stored.passphrase, stored.pack, stagesNeedingImages(stored, book.stages), 0);
  });

  return {
    items: () => items,
    async unlock(passphrase) {
      const result = await fetchEnglishPack(passphrase, { stage, book: book.id });
      if (!result.ok) {
        if (result.error === 'bad-passphrase') queueStoreWrite((store) => store.clearPassphrase());
        return { ok: false, error: result.error };
      }
      unlocked = { passphrase, pack: result.pack };
      queueStoreWrite((store) => store.save(passphrase, result.pack));
      return { ok: true, pack: result.pack };
    },
    onUnlocked(pack) {
      const start = items.length;
      join(pack, start, 0);
      if (unlocked?.pack === pack)
        loadImages(unlocked.passphrase, pack, allStages(book.stages), start);
    },
  };
}
