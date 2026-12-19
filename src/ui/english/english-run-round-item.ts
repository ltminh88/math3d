// Preparing the item a round will actually play: a value-check item whose drawings
// cannot load falls back to the slot's own item, and either way the round remembers
// the item by the fingerprint the anti-repeat draw reads.
import { englishItemFingerprint } from '../../english/engine/english-item-fingerprint';
import { valueCheckSceneFingerprint } from '../../english/engine/items/value-check-item';
import type { EnglishItem } from '../../english/english-types';
import { ensureValueCheckArt } from './value-check-art-loader';

export interface PlayableRoundItem {
  readonly item: EnglishItem;
  readonly usedFallback: boolean;
  readonly seenFingerprint: number;
}

/**
 * Drawings that fail to load (one retry inside) play the slot's own fallback item,
 * exactly as when no pack item filled the round — never a board with blank scenes.
 * A pack item is remembered by its `img:` refs (one item whether its pictures arrived
 * or not); a value-check round by its answer scene (see valueCheckSceneFingerprint).
 */
export async function playableValueCheckOrFallback(
  item: EnglishItem,
  packRefItem: EnglishItem | null,
  fallback: () => EnglishItem,
): Promise<PlayableRoundItem> {
  let usedFallback = false;
  if (item.kind === 'value-check' && !(await ensureValueCheckArt())) {
    item = fallback();
    usedFallback = true;
  }
  const seenFingerprint =
    item.kind === 'value-check'
      ? valueCheckSceneFingerprint(item, item.scenes?.[item.answer ?? -1] as string)
      : englishItemFingerprint(usedFallback || packRefItem === null ? item : packRefItem);
  return { item, usedFallback, seenFingerprint };
}
