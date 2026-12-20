// The run's book pack: the stored pack joins in the background, "Phụ huynh" unlocks it with the
// passphrase, and the book's pictures (the `images` part, one stage at a time) load after both.
// Every picture known in the run resolves every joined item, so indexes stay stable. One walk per
// book runs at a time on the page: an unlock or a wrong passphrase supersedes it, a run's end
// stops its own, and progress is merged into the stored record every few stages, so a later run
// asks only for what is still missing. Store writes run one after another in the background: on
// iPad WebKit an IndexedDB open can stall forever, and the run and the dialog must still answer.
import { englishItemFingerprint } from '../../english/engine/english-item-fingerprint';
import type { EnglishBook } from '../../english/english-books';
import type { EnglishItem, EnglishPack } from '../../english/english-types';
import {
  allStages,
  type PackPartFetch,
  stagesNeedingImages,
  withPackImages,
} from '../../english/pack/fetch-all-pack-images';
import { fetchEnglishPack } from '../../english/pack/pack-client';
import { openPackStore, type PackStore } from '../../english/pack/pack-storage';
import { resolvePackImages } from '../../english/pack/resolve-pack-images';
import { createPackImageWalk } from './english-run-pack-image-walk';
import type { PackUnlockDialogOptions } from './pack-unlock-dialog';
import { preloadValueCheckArt } from './value-check-art-loader';

export interface EnglishRunPack {
  /** Resolved pack items; indexes stay stable as pictures arrive. */
  items(): EnglishItem[];
  /** The same items with their `img:` refs (stable identity for fingerprints). */
  refItems(): EnglishItem[];
  /** Each item's book stage, index for index (none for a pack stored before stages were sent). */
  itemStages(): (number | undefined)[];
  readonly unlock: PackUnlockDialogOptions['unlock'];
  readonly onUnlocked: PackUnlockDialogOptions['onUnlocked'];
  /** The run ended: its picture walk stops before the next stage. */
  dispose(): void;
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
  let refItems: EnglishItem[] = [];
  let items: EnglishItem[] = [];
  let itemStages: (number | undefined)[] = [];
  let images: Readonly<Record<string, string>> = {};
  let unlocked: { passphrase: string; pack: EnglishPack } | null = null;
  let storeWrites: Promise<void> = Promise.resolve();
  const queueStoreWrite = (write: (store: PackStore) => Promise<void>): void => {
    storeWrites = storeWrites
      .then(() => storePromise)
      .then(write)
      .catch(() => {});
  };

  const addImages = (more: Readonly<Record<string, string>> | undefined): void => {
    images = withPackImages({ version: 1, items: [], images }, more ?? {}).images ?? {};
    items = resolvePackImages({ version: 1, items: refItems, images });
  };
  const join = (pack: EnglishPack): void => {
    const earlier = new Map(refItems.map((item, i) => [englishItemFingerprint(item), i]));
    const fresh: EnglishItem[] = [];
    const freshStages: (number | undefined)[] = [];
    pack.items.forEach((item, k) => {
      const stage = pack.itemStages?.[k];
      const at = earlier.get(englishItemFingerprint(item));
      if (at === undefined) {
        fresh.push(item);
        freshStages.push(stage);
      } else if (itemStages[at] === undefined) {
        itemStages[at] = stage;
      }
    });
    refItems = [...refItems, ...fresh];
    itemStages = [...itemStages, ...freshStages];
    addImages(pack.images);
    if (pack.items.some((item) => item.kind === 'value-check')) preloadValueCheckArt();
    root.dataset.packLoaded = 'true';
  };

  const walk = createPackImageWalk({
    book,
    fetchPart,
    queueStoreWrite,
    onImages: addImages,
    onDone: (missing) => {
      root.dataset.packImages = missing === 0 ? 'loaded' : 'partial';
    },
  });

  const supersededBefore = walk.generation();
  void storePromise.then(async (store) => {
    const stored = await store.load().catch(() => null);
    if (!stored || root.dataset.packLoaded === 'true') return;
    join(stored.pack);
    if (walk.generation() !== supersededBefore) return;
    walk.startIfIdle(stored.passphrase, stored.pack, stagesNeedingImages(stored, book.stages));
  });

  return {
    items: () => items,
    refItems: () => refItems,
    itemStages: () => itemStages,
    async unlock(passphrase) {
      const result = await fetchPart(passphrase, { stage, book: book.id });
      if (!result.ok) {
        if (result.error === 'bad-passphrase') {
          walk.supersede();
          queueStoreWrite((store) => store.clearPassphrase());
        }
        return { ok: false, error: result.error };
      }
      unlocked = { passphrase, pack: result.pack };
      walk.supersede();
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
      join(pack);
      if (unlocked?.pack === pack) walk.start(unlocked.passphrase, pack, allStages(book.stages));
    },
    dispose: () => walk.dispose(),
  };
}
