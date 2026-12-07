// Pack pictures for a whole book: the pack function serves its `images` part one stage at a
// time, while its `items` part holds every stage's items. The client asks each stage in turn
// and merges the maps, so an item resolves its `img:<book>-<stage>-<slug>` whatever stage it
// came from. A stage that fails or times out is skipped (listed in `missingStages` for a later
// retry); 3 failed stages in a row (offline, a rate limit), a wrong passphrase or `shouldStop`
// stop the walk, the rest counted missing. Only `data:image/` values are kept.
import type { EnglishBookId, EnglishPack } from '../english-types';
import {
  type EnglishPackFetchResult,
  type FetchEnglishPackOptions,
  fetchEnglishPack,
} from './pack-client';
import type { StoredEnglishPack } from './pack-storage';

export type PackPartFetch = (
  passphrase: string,
  options: FetchEnglishPackOptions,
) => Promise<EnglishPackFetchResult>;

export interface AllPackImages {
  readonly images: Record<string, string>;
  readonly missingStages: number[];
  readonly badPassphrase: boolean;
  /** The walk ended before its last stage (give-up, wrong passphrase or `shouldStop`). */
  readonly stopped: boolean;
}

const MAX_FAILURES_IN_A_ROW = 3;

export const allStages = (count: number): number[] =>
  Array.from({ length: count }, (_, i) => i + 1);

export async function fetchAllPackImages(
  passphrase: string,
  book: EnglishBookId,
  stages: readonly number[],
  fetchPart: PackPartFetch = fetchEnglishPack,
  shouldStop: () => boolean = () => false,
): Promise<AllPackImages> {
  const images = new Map<string, string>();
  const missingStages: number[] = [];
  const done = (badPassphrase: boolean, stopped: boolean): AllPackImages => ({
    images: Object.fromEntries(images),
    missingStages,
    badPassphrase,
    stopped,
  });
  let failuresInARow = 0;
  for (const [index, stage] of stages.entries()) {
    if (shouldStop()) {
      missingStages.push(...stages.slice(index));
      return done(false, true);
    }
    let result: EnglishPackFetchResult;
    try {
      result = await fetchPart(passphrase, { part: 'images', stage, book });
    } catch {
      result = { ok: false, error: 'offline' };
    }
    if (!result.ok) {
      failuresInARow += 1;
      const badPassphrase = result.error === 'bad-passphrase';
      if (badPassphrase || failuresInARow >= MAX_FAILURES_IN_A_ROW) {
        missingStages.push(...stages.slice(index));
        return done(badPassphrase, true);
      }
      missingStages.push(stage);
      continue;
    }
    failuresInARow = 0;
    for (const [key, data] of Object.entries(result.pack.images ?? {})) {
      if (data.startsWith('data:image/') && !images.has(key)) images.set(key, data);
    }
  }
  return done(false, false);
}

export function withPackImages(
  pack: EnglishPack,
  images: Readonly<Record<string, string>>,
): EnglishPack {
  const merged = new Map([...Object.entries(pack.images ?? {}), ...Object.entries(images)]);
  return { ...pack, images: Object.fromEntries(merged) };
}

/** Stages whose images a stored pack still lacks (none without a passphrase to ask with). */
export function stagesNeedingImages(stored: StoredEnglishPack, bookStages: number): number[] {
  if (!stored.passphrase) return [];
  if (stored.pack.images === undefined) return allStages(bookStages);
  const missing: unknown = stored.missingImageStages;
  if (!Array.isArray(missing)) return [];
  return missing.filter((s) => Number.isInteger(s) && s >= 1 && s <= bookStages);
}
