// Whether a round plays the book's item or the game's own one. The book has only a few items for
// a stage's slot, so with the book always first a child met the same ones run after run and the
// game's own ones hardly ever. The order now: the book's item of this stage while the child has
// not met it, then an own item not met, then an earlier stage's book item not met; when all were
// met, the one met longest ago.
import type { EnglishItem } from '../english-types';
import { englishItemFingerprint } from './english-item-fingerprint';
import type { FreshEnglishItem } from './fresh-english-item';
import type { PackStageGate } from './pack-item-pick';

export type BookOrOwnItem =
  | { readonly packIndex: number; readonly own: null }
  | { readonly packIndex: -1; readonly own: FreshEnglishItem };

/**
 * `packIndex` is what `pickPackItem` offers (-1 when the book has nothing for the round) and
 * `drawOwn` the game's own draw, called only when the choice needs it. A value check always
 * plays the book's item: its scenes are drawn anew every time.
 */
export function bookOrOwnItem(
  packItems: readonly EnglishItem[],
  packIndex: number,
  gate: PackStageGate,
  seen: readonly number[],
  drawOwn: () => FreshEnglishItem,
): BookOrOwnItem {
  const book = packItems[packIndex];
  if (book === undefined) return { packIndex: -1, own: drawOwn() };
  const playBook = { packIndex, own: null } as const;
  if (book.kind === 'value-check') return playBook;
  const bookSeenAt = seen.lastIndexOf(englishItemFingerprint(book));
  if (bookSeenAt < 0 && gate.itemStages[packIndex] === gate.stage) return playBook;
  const own = drawOwn();
  const ownSeenAt = seen.lastIndexOf(own.fingerprint);
  return ownSeenAt < 0 || ownSeenAt < bookSeenAt ? { packIndex: -1, own } : playBook;
}
