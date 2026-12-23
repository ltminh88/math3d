// The picture of a round in a level's panel: the box is cleared of the last round's picture and of
// the mark a column sum leaves on it (daily-item-picture.ts), then this round's picture goes in.
import type { PracticeItem } from '../../practice/practice-scene';
import { type ItemPicture, mountItemPicture } from '../../ui/daily-item-picture';

/** Nothing is drawn, and nothing comes back, for a panel without a box for pictures. */
export function showRoundPicture(
  host: HTMLElement | undefined,
  item: PracticeItem,
): ItemPicture | undefined {
  if (!host) return undefined;
  host.replaceChildren();
  delete host.dataset.keepsAnswers;
  return mountItemPicture(host, item);
}
