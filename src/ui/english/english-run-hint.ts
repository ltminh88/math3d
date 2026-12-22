// What one tap on "Gợi ý" does in an English run round: which widget help runs at each rung,
// whether it placed something the reward may count, and the line the run says about it.
import type { EnglishItem } from '../../english/english-types';
import { isSentenceMatch, isSpellItem, kindTraits } from './english-kind-traits';
import type { tei } from './english-strings';
import type { EnglishWidget } from './english-widget-layout';

export type EnglishStringKey = Parameters<typeof tei>[0];

export interface RunHintStep {
  /** The widget placed a tile, locked a pair or removed an option. */
  readonly placed: boolean;
  readonly message: EnglishStringKey;
}

/** Rung 1 also helps on tile items and sentence boards, so the first hint does something visible. */
const helpsOnRung1 = (item: EnglishItem): boolean =>
  kindTraits(item.kind).helpOnceOnRung1 || isSentenceMatch(item);

function helpedMessage(item: EnglishItem, rung: number): EnglishStringKey {
  const again = rung >= 2 && helpsOnRung1(item);
  if (item.kind === 'order-words') {
    if (isSpellItem(item)) return again ? 'hintLetterPlacedAgain' : 'hintLetterPlaced';
    return again ? 'hintWordPlacedAgain' : 'hintWordPlaced';
  }
  if (item.kind === 'match-pairs') return again ? 'hintPairMatchedAgain' : 'hintPairMatched';
  if (item.kind === 'sentence-builder') return again ? 'hintCardPlacedAgain' : 'hintCardPlaced';
  if (item.kind === 'word-search') return 'hintFirstLetterShown';
  if (item.kind === 'trace-letter') return 'hintStrokeShown';
  if (item.kind === 'place-sticker') return again ? 'hintStickerShown' : 'hintPlaceShown';
  if (item.kind === 'color-by-text') return again ? 'hintColorShown' : 'hintObjectShown';
  if (item.kind === 'case-pair') return again ? 'hintCasePairShown' : 'hintCasePairSound';
  if (item.kind === 'value-check') return again ? 'hintValueCheckShown' : 'hintNarrowed';
  return 'hintNarrowed';
}

export function runHintStep(
  item: EnglishItem,
  rung: number,
  widget: Pick<EnglishWidget, 'helpOnce'>,
): RunHintStep {
  if (rung === 1 && !helpsOnRung1(item)) return { placed: false, message: 'hintEncourage' };
  if (widget.helpOnce()) return { placed: true, message: helpedMessage(item, rung) };
  const tiles = item.kind === 'order-words' || item.kind === 'sentence-builder';
  return { placed: false, message: tiles ? 'hintTilesInPlace' : 'hintEncourage' };
}
