// Mounting one English item's widget (Phase 6): shared by the island run
// (8 rounds) and the daily adapter (1 item). The run owns the feedback line,
// the hint button and the Next button; the widget only reports taps and
// paints its own states (correct / wrong / revealed / gloss).
import type { EnglishItem } from '../../english/english-types';
import { mountCasePairBoard } from './case-pair-board';
import { mountColorByTextBoard } from './color-by-text-board';
import { glossesFor, speakTextFor } from './english-item-text';
import { kindTraits } from './english-kind-traits';
import type {
  EnglishWidget,
  EnglishWidgetHooks,
  EnglishWidgetOptions,
} from './english-widget-layout';
import {
  hooksThatDropNotes,
  type WidgetSpeech,
  widgetSpeechOptions,
  widgetThatDropsNotes,
} from './english-widget-speech';
import { mountFillChoice } from './fill-choice';
import { mountInitialSoundGrid } from './initial-sound-grid';
import { mountLetterChoice } from './letter-choice';
import { mountNumberPicturesBoard } from './number-pictures-board';
import { mountPictureChoiceGrid } from './picture-choice-grid';
import { mountPlaceStickerBoard } from './place-sticker-board';
import { mountReadAnswerCard } from './read-answer-card';
import { mountSentenceBuilderCard } from './sentence-builder-card';
import { mountSentenceChoice } from './sentence-choice';
import { mountTapPairMatcher } from './tap-pair-matcher';
import { mountTraceLetterPad } from './trace-letter-pad';
import { mountTrueFalseCard } from './true-false-card';
import { mountValueCheckBoard } from './value-check-board';
import { mountWordSearchBoard } from './word-search-board';
import { mountWordTileOrder } from './word-tile-order';
import './look-wb-variants.css';

export { glossesFor, speakTextFor } from './english-item-text';

export function mountWidget(
  item: EnglishItem,
  hooks: EnglishWidgetHooks,
  speech: WidgetSpeech,
  hideWord: boolean,
): EnglishWidget {
  // The traits table gates the "🔊 Nghe" button: read-and-answer speaks per
  // text line from its own widget (3B), so the run button stays off for it.
  const options: EnglishWidgetOptions = {
    glosses: glossesFor(item),
    ...widgetSpeechOptions(speech, kindTraits(item.kind).speakPrompt ? speakTextFor(item) : null),
    hideWord,
  };
  return widgetThatDropsNotes(mountKind(item, hooksThatDropNotes(hooks, speech), options), speech);
}

function mountKind(
  item: EnglishItem,
  hooks: EnglishWidgetHooks,
  options: EnglishWidgetOptions,
): EnglishWidget {
  switch (item.kind) {
    case 'listen-pick-picture':
      return mountPictureChoiceGrid(item, hooks, options);
    case 'letter-pick':
      return mountLetterChoice(item, hooks, options);
    case 'fill-pattern':
      return mountFillChoice(item, hooks, options);
    case 'match-pairs':
      return mountTapPairMatcher(item, hooks, options);
    case 'order-words':
      return mountWordTileOrder(item, hooks, options);
    case 'trace-letter':
      return mountTraceLetterPad(item, hooks, options);
    case 'listen-choose-sentence':
      return mountSentenceChoice(item, hooks, options);
    case 'read-and-answer':
      return mountReadAnswerCard(item, hooks, options);
    case 'same-initial-sound':
      return mountInitialSoundGrid(item, hooks, options);
    case 'true-false':
      return mountTrueFalseCard(item, hooks, options);
    case 'number-pictures':
      return mountNumberPicturesBoard(item, hooks, options);
    case 'word-search':
      return mountWordSearchBoard(item, hooks, options);
    case 'sentence-builder':
      return mountSentenceBuilderCard(item, hooks, options);
    case 'place-sticker':
      return mountPlaceStickerBoard(item, hooks, options);
    case 'color-by-text':
      return mountColorByTextBoard(item, hooks, options);
    case 'case-pair':
      return mountCasePairBoard(item, hooks, options);
    case 'value-check':
      return mountValueCheckBoard(item, hooks, options);
  }
}
