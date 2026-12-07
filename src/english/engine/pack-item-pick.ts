// Pack item pick (question-bank E3): which stored passphrase-pack item fills a round.
// Pure: compares fingerprints only, never the pack's text.
import type {
  EnglishItem,
  EnglishItemKind,
  EnglishSkillId,
  TrueFalseLayout,
} from '../english-types';
import { englishItemFingerprint } from './english-item-fingerprint';

export interface PackSlot {
  readonly skillId: EnglishSkillId;
  readonly kind: EnglishItemKind;
  readonly pictureFill?: true;
  readonly trueFalseLayout?: TrueFalseLayout;
}

const layoutFits = (item: EnglishItem, layout: TrueFalseLayout | undefined): boolean =>
  item.kind !== 'true-false' ||
  layout === undefined ||
  (item.pictures.length === 1) === (layout === 'single');

const matchesSlot = (item: EnglishItem, slot: PackSlot): boolean =>
  item.skillId === slot.skillId &&
  item.kind === slot.kind &&
  (item.kind === 'fill-pattern' && item.picture !== undefined) === (slot.pictureFill === true) &&
  layoutFits(item, slot.trueFalseLayout);

/**
 * The index of the pack item for this round, or -1. Among items not used this run
 * (`usedPack`) that match the slot: the first whose fingerprint is not in `seen`,
 * else the least recently seen one. `seen` is oldest first, newest last
 * (`FactStat.seen` + this run's shown); a repeated fingerprint counts at its last
 * position, like `drawFresh`.
 */
export function pickPackItem(
  packItems: readonly EnglishItem[],
  usedPack: ReadonlySet<number>,
  slot: PackSlot,
  seen: readonly number[],
): number {
  let best = -1;
  let bestSeenAt = Infinity;
  for (let i = 0; i < packItems.length; i++) {
    const item = packItems[i] as EnglishItem;
    if (usedPack.has(i) || !matchesSlot(item, slot)) continue;
    const seenAt = seen.lastIndexOf(englishItemFingerprint(item));
    if (seenAt === -1) return i;
    if (seenAt < bestSeenAt) {
      bestSeenAt = seenAt;
      best = i;
    }
  }
  return best;
}
