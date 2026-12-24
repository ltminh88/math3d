// The game's draw with a book's pack loaded, for the English run simulator: the same choice
// between the book's item and an own one as `src/ui/english/english-run-round-item.ts`. The packs
// stay on the machine that built them (`.english-pack/`, never committed), so a machine without
// them has nothing to replay.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { bookOrOwnItem } from '../../src/english/engine/book-or-own-item';
import { englishItemFingerprint } from '../../src/english/engine/english-item-fingerprint';
import { freshPlannedItem, playablePackItem } from '../../src/english/engine/fresh-english-item';
import { pickPackItem } from '../../src/english/engine/pack-item-pick';
import type { EnglishBookId, EnglishItem } from '../../src/english/english-types';
import type { EnglishDraw } from './english-repeat-run-simulator';

export interface BookPack {
  readonly items: readonly EnglishItem[];
  /** Each item's stage, index for index. */
  readonly itemStages: readonly number[];
}

/** The pack of `book` in `dir`, each item once like the game joins it; null when it is not there. */
export function readBookPack(dir: string, book: EnglishBookId): BookPack | null {
  const file = join(dir, `pack-${book}.json`);
  if (!existsSync(file)) return null;
  const { stages } = JSON.parse(readFileSync(file, 'utf8')) as {
    stages: Record<string, { items: EnglishItem[] }>;
  };
  const joined = new Map<number, { item: EnglishItem; stage: number }>();
  for (const [stage, { items }] of Object.entries(stages))
    for (const item of items) {
      const fingerprint = englishItemFingerprint(item);
      if (!joined.has(fingerprint)) joined.set(fingerprint, { item, stage: Number(stage) });
    }
  const entries = [...joined.values()];
  return { items: entries.map((e) => e.item), itemStages: entries.map((e) => e.stage) };
}

/** The draw of `stage`'s runs with `pack` loaded; a run uses each of its items at most once. */
export function drawWithBookPack(pack: BookPack, stage: number): EnglishDraw {
  const gate = { stage, itemStages: pack.itemStages };
  const usedPack = new Set<number>();
  let run = 0;
  return ({ runNo, planned, tier, unit, rng, seen }) => {
    if (runNo !== run) usedPack.clear();
    run = runNo;
    const offered = pickPackItem(pack.items, usedPack, planned, seen, gate);
    const { packIndex, own } = bookOrOwnItem(pack.items, offered, gate, seen, () =>
      freshPlannedItem(planned, tier, unit, rng, seen),
    );
    if (own !== null) return own.item;
    usedPack.add(packIndex);
    return playablePackItem(pack.items[packIndex] as EnglishItem, rng, seen);
  };
}
