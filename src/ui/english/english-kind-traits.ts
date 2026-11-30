// Per-kind round traits (expansion Phase 0): what the run does with an item
// of each kind, beyond the widget itself. `speakPrompt` gates the "🔊 Nghe"
// button (the run speaks the item's prompt); `helpOnceOnRung1` makes hint
// rung 1 show the widget's one-time help. Only `order-words` uses the help
// today — the traits table exists so 3A/3B can flip a kind without touching
// the run or the daily adapter.
import type { EnglishItemKind } from '../../english/english-types';

export interface EnglishKindTraits {
  /** The "🔊 Nghe" button speaks the item's prompt. */
  readonly speakPrompt: boolean;
  /** Hint rung 1 shows the widget's one-time help. */
  readonly helpOnceOnRung1: boolean;
}

export const ENGLISH_KIND_TRAITS: Readonly<Record<EnglishItemKind, EnglishKindTraits>> =
  Object.freeze({
    'listen-pick-picture': { speakPrompt: true, helpOnceOnRung1: false },
    'match-pairs': { speakPrompt: true, helpOnceOnRung1: false },
    'order-words': { speakPrompt: true, helpOnceOnRung1: true },
    'fill-pattern': { speakPrompt: true, helpOnceOnRung1: false },
    'letter-pick': { speakPrompt: true, helpOnceOnRung1: false },
    // 3A: the pad speaks the letter (the 🔊 button), no one-time help.
    'trace-letter': { speakPrompt: true, helpOnceOnRung1: false },
    // 3B: the sentence is the prompt; the read item speaks per line instead
    // (its widget gives each text line its own speaker button), so the run
    // button stays off for it.
    'listen-choose-sentence': { speakPrompt: true, helpOnceOnRung1: false },
    'read-and-answer': { speakPrompt: false, helpOnceOnRung1: false },
    'same-initial-sound': { speakPrompt: true, helpOnceOnRung1: false },
  });

export function kindTraits(kind: EnglishItemKind): EnglishKindTraits {
  return ENGLISH_KIND_TRAITS[kind];
}
