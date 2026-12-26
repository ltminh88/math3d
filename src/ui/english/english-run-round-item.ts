// The item one English round plays, the book's or the game's own, ready to show, and the
// fingerprint the anti-repeat draw remembers it by.
import { bookOrOwnItem } from '../../english/engine/book-or-own-item';
import { englishItemFingerprint } from '../../english/engine/english-item-fingerprint';
import {
  type FreshEnglishItem,
  freshPlannedItem,
  playablePackItem,
} from '../../english/engine/fresh-english-item';
import type { PlannedRound } from '../../english/engine/item-planner';
import { valueCheckSceneFingerprint } from '../../english/engine/items/value-check-item';
import { pickPackItem } from '../../english/engine/pack-item-pick';
import type { EnglishItem } from '../../english/english-types';
import { mergeAvoid } from '../../learning/last-run-items';
import { skillTierOf } from '../../learning/skill-tiers';
import type { EnglishRoundContext } from './english-run-round-types';
import { ensureValueCheckArt } from './value-check-art-loader';

/**
 * A pack item is remembered by its `img:` refs (one item whether its pictures arrived
 * or not); a value-check round by its answer scene (see valueCheckSceneFingerprint).
 */
export async function itemForRound(
  ctx: EnglishRoundContext,
  planned: PlannedRound,
): Promise<FreshEnglishItem> {
  const { packItems, packRefItems, packGate, usedPack } = ctx;
  const { rng } = ctx.learning;
  const stat = ctx.learning.stats()[`sk:${planned.skillId}`];
  // A review round drills an earlier skill from that skill's own unit: the current unit has no
  // words in the earlier skill's range, so generating from it would throw on an empty pool.
  const unit =
    planned.source === 'review' ? (ctx.reviewUnitFor?.(planned.skillId) ?? ctx.unit) : ctx.unit;
  const seen = mergeAvoid(stat?.seen ?? [], ctx.lastRun.previous, ctx.shown);
  const lately = [...ctx.lastRun.previous, ...ctx.shown];
  const drawOwn = () => freshPlannedItem(planned, skillTierOf(stat), unit, rng, seen, lately);
  // A stored pack item joins when skill + kind (and picture fill) match and it belongs to
  // this stage or an earlier one, preferring unseen; previous-run items come last.
  const offered = pickPackItem(packRefItems, usedPack, planned, seen, packGate);
  const { packIndex, own } = bookOrOwnItem(packRefItems, offered, packGate, seen, drawOwn);
  if (own !== null) return own;
  usedPack.add(packIndex);
  const item = playablePackItem(packItems[packIndex] as EnglishItem, rng, seen);
  if (item.kind !== 'value-check')
    return { item, fingerprint: englishItemFingerprint(packRefItems[packIndex] as EnglishItem) };
  // Drawings that fail to load (one retry inside) play the slot's own fallback item,
  // exactly as when no pack item filled the round — never a board with blank scenes.
  if (!(await ensureValueCheckArt())) return drawOwn();
  const answerScene = item.scenes?.[item.answer ?? -1] as string;
  return { item, fingerprint: valueCheckSceneFingerprint(item, answerScene) };
}
