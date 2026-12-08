// The picture walk of one book pack: asks the `images` part stage by stage, a few stages per step,
// and after each step merges what arrived into the stored record (load → merge → save), so it
// never drops pictures another walk stored. One walk per book pack key runs on the page: `start`
// supersedes the running one, `startIfIdle` leaves it be. A disposed walk (its run ended) frees
// its slot at once, stops before its next stage and still saves the stages it fetched, unless a
// newer walk superseded it — then it saves nothing.
import type { EnglishBook } from '../../english/english-books';
import type { EnglishPack } from '../../english/english-types';
import {
  allStages,
  fetchAllPackImages,
  type PackPartFetch,
  withPackImages,
} from '../../english/pack/fetch-all-pack-images';
import type { PackStore, StoredEnglishPack } from '../../english/pack/pack-storage';

const STAGES_PER_SAVE = 5;
const generations = new Map<string, number>();
const running = new Map<string, number>();

export interface PackImageWalkOptions {
  readonly book: EnglishBook;
  readonly fetchPart: PackPartFetch;
  readonly queueStoreWrite: (write: (store: PackStore) => Promise<void>) => void;
  readonly onImages: (images: Readonly<Record<string, string>>) => void;
  readonly onDone: (missingStages: number) => void;
}

/** Stages the stored record still lacks (every stage while it has no pictures at all). */
function recordMissing(stored: StoredEnglishPack | null, bookStages: number): number[] {
  if (!stored || stored.pack.images === undefined) return allStages(bookStages);
  const missing: unknown = stored.missingImageStages;
  return Array.isArray(missing) ? missing.filter((s) => Number.isInteger(s)) : [];
}

export function createPackImageWalk(options: PackImageWalkOptions) {
  const { book, fetchPart, queueStoreWrite } = options;
  const key = book.packKey;
  const generation = (): number => generations.get(key) ?? 0;
  const supersede = (): number => {
    const next = generation() + 1;
    generations.set(key, next);
    return next;
  };
  let disposed = false;
  let ownWalk = -1;

  const saveStep = (passphrase: string, pack: EnglishPack, step: number[], got: AllStep) => {
    const mine = generation();
    queueStoreWrite(async (store) => {
      if (generation() !== mine) return;
      const stored = await store.load().catch(() => null);
      const loaded = step.filter((s) => !got.missingStages.includes(s));
      const before = recordMissing(stored, book.stages).filter((s) => !loaded.includes(s));
      const missing = [...new Set([...before, ...got.missingStages])].sort((a, b) => a - b);
      const merged = withPackImages(withPackImages(pack, stored?.pack.images ?? {}), got.images);
      await store.save(passphrase, merged, missing);
    });
  };

  const run = async (passphrase: string, pack: EnglishPack, stages: number[], mine: number) => {
    const live = () => !disposed && generation() === mine;
    let missing = 0;
    try {
      for (let i = 0; i < stages.length && live(); i += STAGES_PER_SAVE) {
        const step = stages.slice(i, i + STAGES_PER_SAVE);
        const got = await fetchAllPackImages(passphrase, book.id, step, fetchPart, () => !live());
        if (generation() !== mine) return;
        if (got.badPassphrase) {
          supersede();
          queueStoreWrite((store) => store.clearPassphrase());
          return;
        }
        saveStep(passphrase, pack, step, got);
        if (disposed) return;
        options.onImages(got.images);
        missing += got.missingStages.length;
        if (got.stopped) {
          missing += stages.length - i - step.length;
          break;
        }
      }
      if (live()) options.onDone(missing);
    } finally {
      if (running.get(key) === mine) running.delete(key);
    }
  };

  const start = (passphrase: string, pack: EnglishPack, stages: number[]): void => {
    if (disposed || !passphrase || stages.length === 0) return;
    const mine = supersede();
    ownWalk = mine;
    running.set(key, mine);
    void run(passphrase, pack, stages, mine);
  };

  return {
    generation,
    supersede,
    start,
    startIfIdle(passphrase: string, pack: EnglishPack, stages: number[]): void {
      if (running.get(key) === generation()) return;
      start(passphrase, pack, stages);
    },
    dispose(): void {
      disposed = true;
      if (running.get(key) === ownWalk) running.delete(key);
    },
  };
}

type AllStep = Awaited<ReturnType<typeof fetchAllPackImages>>;
