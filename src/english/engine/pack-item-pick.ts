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
  readonly valueCheckUnit?: number;
}

const layoutFits = (item: EnglishItem, layout: TrueFalseLayout | undefined): boolean =>
  item.kind !== 'true-false' ||
  layout === undefined ||
  (item.pictures.length === 1) === (layout === 'single');

const matchesSlot = (item: EnglishItem, slot: PackSlot): boolean =>
  item.skillId === slot.skillId &&
  item.kind === slot.kind &&
  // One value-check item per unit, and the stage gate allows earlier stages: without this
  // an unseen earlier unit would take a later lesson's round.
  (item.kind !== 'value-check' || item.unit === slot.valueCheckUnit) &&
  (item.kind === 'fill-pattern' && item.picture !== undefined) === (slot.pictureFill === true) &&
  layoutFits(item, slot.trueFalseLayout);

/** Which pack items a run's stage may take: its own stage's and earlier ones'. */
export interface PackStageGate {
  /** The run's stage (a review stage counts as its own number). */
  readonly stage: number;
  /** Each pack item's stage, index for index; an item with none is never picked. */
  readonly itemStages: readonly (number | undefined)[];
}

/**
 * The index of the pack item for this round, or -1. Among items not used this run
 * (`usedPack`) that match the slot and whose stage is at most `gate.stage` (a later
 * stage's item would show words before they are taught): an unseen one of the nearest
 * stage (the current one first, array order within a stage), else the least recently
 * seen one. `seen` is oldest first, newest last (`FactStat.seen` + this run's shown);
 * a repeated fingerprint counts at its last position, like `drawFresh`.
 */
export function pickPackItem(
  packItems: readonly EnglishItem[],
  usedPack: ReadonlySet<number>,
  slot: PackSlot,
  seen: readonly number[],
  gate: PackStageGate,
): number {
  let unseen = -1;
  let unseenStage = -Infinity;
  let best = -1;
  let bestSeenAt = Infinity;
  for (let i = 0; i < packItems.length; i++) {
    const item = packItems[i] as EnglishItem;
    const stage = gate.itemStages[i];
    if (stage === undefined || stage > gate.stage) continue;
    if (usedPack.has(i) || !matchesSlot(item, slot)) continue;
    const seenAt = seen.lastIndexOf(englishItemFingerprint(item));
    if (seenAt === -1) {
      if (stage > unseenStage) {
        unseenStage = stage;
        unseen = i;
      }
    } else if (seenAt < bestSeenAt) {
      bestSeenAt = seenAt;
      best = i;
    }
  }
  return unseen >= 0 ? unseen : best;
}
