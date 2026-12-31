// A paragraph of three or four printed sentences for stages 21–23, and what a card may ask
// about it. Each stage fills only the parts its own questions need.
import type { PassageQuestion } from './passage';

export interface LongPassage {
  /** Printed as in a book: a capital letter and a full stop each. */
  readonly sentences: readonly string[];
  /** The scene that fits this text and no other of its table; left out when none fits. */
  readonly pictures?: readonly [string, string];
  /** Three questions in the order of the text; a card asks two that follow each other. */
  readonly questions?: readonly [PassageQuestion, PassageQuestion, PassageQuestion];
  /** What the whole text is about, and two things that only one sentence of it tells. */
  readonly about?: { readonly right: string; readonly wrong: readonly [string, string] };
  /** The text in other words, and the same with one detail changed, not always its number. */
  readonly says?: { readonly right: string; readonly wrong: string };
  /** A word that stands once in the text, and two near it in spelling that make no sense there. */
  readonly gap?: { readonly word: string; readonly wrong: readonly [string, string] };
  /** What happens, one card for each sentence, in its order. */
  readonly events?: readonly [string, string, string, string];
  /** Two last sentences that go against the text; the right one is the last of `sentences`. */
  readonly endings?: readonly [string, string];
}
