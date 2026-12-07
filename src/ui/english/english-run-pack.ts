// The run's book pack: the stored pack joins in the background, "Phụ huynh" unlocks it with the
// passphrase, and the book's pictures (the `images` part, one stage at a time) load after both.
// Every picture known in the run (stored or fetched) resolves every joined item, so indexes stay
// stable and an earlier range never keeps a fallback. A newer unlock, or a wrong passphrase,
// drops an older walk's result. The device store is written in the background, one write after
// another: on iPad WebKit an IndexedDB open can stall forever, and the run and dialog must answer.
import type { EnglishBook } from '../../english/english-books';
import type { EnglishItem, EnglishPack } from '../../english/english-types';
import {
  allStages,
  fetchAllPackImages,
  type PackPartFetch,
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
  /** The same items with their `img:` refs (stable identity for fingerprints). */
  refItems(): EnglishItem[];
  readonly unlock: PackUnlockDialogOptions['unlock'];
  readonly onUnlocked: PackUnlockDialogOptions['onUnlocked'];
}

export interface EnglishRunPackDeps {
  readonly fetchPart?: PackPartFetch;
  readonly openStore?: (packKey: string) => Promise<PackStore>;
}

export function createEnglishRunPack(
  book: EnglishBook,
  stage: number,
  root: HTMLElement,
  deps: EnglishRunPackDeps = {},
): EnglishRunPack {
  const fetchPart = deps.fetchPart ?? fetchEnglishPack;
  const storePromise = (deps.openStore ?? openPackStore)(book.packKey);
  const joined: EnglishPack[] = [];
  let images: Readonly<Record<string, string>> = {};
  let items: EnglishItem[] = [];
  let refItems: EnglishItem[] = [];
  let unlocked: { passphrase: string; pack: EnglishPack } | null = null;
  let generation = 0;
  let storeWrites: Promise<void> = Promise.resolve();
  const queueStoreWrite = (write: (store: PackStore) => Promise<void>): void => {
    storeWrites = storeWrites
      .then(() => storePromise)
      .then(write)
      .catch(() => {});
  };

  const refresh = (): void => {
    refItems = joined.flatMap((p) => p.items);
    items = joined.flatMap((p) => resolvePackImages(withPackImages(p, images)));
    root.dataset.packLoaded = 'true';
  };
  const addImages = (more: Readonly<Record<string, string>> | undefined): void => {
    images = withPackImages({ version: 1, items: [], images }, more ?? {}).images ?? {};
  };

  const loadImages = (passphrase: string, pack: EnglishPack, stages: number[]): void => {
    if (stages.length === 0) return;
    const mine = ++generation;
    void fetchAllPackImages(passphrase, book.id, stages, fetchPart).then((result) => {
      if (mine !== generation) return;
      if (result.badPassphrase) {
        queueStoreWrite((store) => store.clearPassphrase());
        return;
      }
      addImages(result.images);
      const missing = result.missingStages;
      queueStoreWrite((store) => store.save(passphrase, withPackImages(pack, images), missing));
      refresh();
      root.dataset.packImages = missing.length === 0 ? 'loaded' : 'partial';
    });
  };

  void storePromise.then(async (store) => {
    const stored = await store.load().catch(() => null);
    if (!stored || root.dataset.packLoaded === 'true') return;
    const { images: storedImages, ...pack } = stored.pack;
    addImages(storedImages);
    joined.splice(0, joined.length, pack);
    refresh();
    loadImages(stored.passphrase, pack, stagesNeedingImages(stored, book.stages));
  });

  return {
    items: () => items,
    refItems: () => refItems,
    async unlock(passphrase) {
      const result = await fetchPart(passphrase, { stage, book: book.id });
      if (!result.ok) {
        if (result.error === 'bad-passphrase') {
          generation += 1;
          queueStoreWrite((store) => store.clearPassphrase());
        }
        return { ok: false, error: result.error };
      }
      unlocked = { passphrase, pack: result.pack };
      queueStoreWrite(async (store) => {
        const kept = (await store.load().catch(() => null))?.pack.images;
        await store.save(
          passphrase,
          withPackImages(result.pack, kept ?? {}),
          allStages(book.stages),
        );
      });
      return { ok: true, pack: result.pack };
    },
    onUnlocked(pack) {
      const { images: packImages, ...withoutImages } = pack;
      addImages(packImages);
      joined.push(withoutImages);
      refresh();
      if (unlocked?.pack === pack) loadImages(unlocked.passphrase, pack, allStages(book.stages));
    },
  };
}
