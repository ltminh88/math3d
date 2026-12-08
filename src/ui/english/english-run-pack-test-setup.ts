import { ENGLISH_BOOKS } from '../../english/english-books';
import type { EnglishItem, EnglishPack } from '../../english/english-types';
import type { PackPartFetch } from '../../english/pack/fetch-all-pack-images';
import type { EnglishPackFetchResult } from '../../english/pack/pack-client';
import { createMemoryPackStore, type PackStore } from '../../english/pack/pack-storage';
import { createEnglishRunPack } from './english-run-pack';

export const DATA = 'data:image/svg+xml,zib';

export const listen = (word: string): EnglishItem => ({
  kind: 'listen-pick-picture',
  skillId: 'en-words-a-d',
  source: 'pack',
  word,
  choices: [
    { word, picture: `img:cec-2-${word}` },
    { word: 'qux', picture: '🐦' },
  ],
});
export const itemsPack = (words: string[]): EnglishPack => ({
  version: 1,
  items: words.map(listen),
});

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
export const settle = async () => {
  for (let i = 0; i < 20; i++) await flush();
};

/** Stage 2 holds the two test pictures; every other stage answers an empty map. */
export const imagesFor = (stage?: number): EnglishPackFetchResult => {
  const images: Record<string, string> =
    stage === 2 ? { 'cec-2-zib': DATA, 'cec-2-wug': DATA } : {};
  return { ok: true, pack: { version: 1, items: [], images } };
};

export const picture = (item: EnglishItem | undefined) =>
  item?.kind === 'listen-pick-picture' ? item.choices[0]?.picture : undefined;

let keyNo = 0;

/** A fresh pack key per setup: walks are tracked per book pack key for the whole page. */
export function setupRunPack(
  answer: (part: string, stage?: number) => ReturnType<PackPartFetch>,
  stages = 3,
) {
  const store = createMemoryPackStore();
  const book = { ...ENGLISH_BOOKS.cec, stages, packKey: `test-${++keyNo}` };
  const calls: { part?: string; stage?: number }[] = [];
  const gates: (() => void)[] = [];
  let hold = false;
  let openGate: (() => void) | null = null;
  const fetchPart: PackPartFetch = async (_p, options) => {
    calls.push({ part: options.part, stage: options.stage });
    if (hold && options.part === 'images') await new Promise<void>((r) => gates.push(r));
    return answer(options.part ?? 'items', options.stage);
  };
  const openStore = async (): Promise<PackStore> => {
    if (openGate === null) return store;
    await new Promise<void>((r) => {
      openGate = r;
    });
    return store;
  };
  const root = () => ({ dataset: {} as Record<string, string> }) as unknown as HTMLElement;
  const firstRoot = root();
  return {
    store,
    calls,
    root: firstRoot,
    imageStages: () => calls.filter((c) => c.part === 'images').map((c) => c.stage),
    create: (el = firstRoot) => createEnglishRunPack(book, 1, el, { fetchPart, openStore }),
    newRoot: root,
    holdImages: () => {
      hold = true;
    },
    release: async (times = 1) => {
      for (let i = 0; i < times; i++) {
        for (const g of gates.splice(0)) g();
        await settle();
      }
    },
    holdStoreOpen: () => {
      openGate = () => {};
    },
    openStoreNow: () => openGate?.(),
  };
}
