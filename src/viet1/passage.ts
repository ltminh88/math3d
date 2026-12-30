/** One question about a passage: its answer, and two wrong ones of the same kind. */
export interface PassageQuestion {
  readonly ask: string;
  readonly right: string;
  readonly wrong: readonly [string, string];
}

/** A short text, a story or a paragraph, read with the sounds learned by its stage. */
export interface Passage {
  /** Printed as in a book: a capital letter and a full stop each. */
  readonly sentences: readonly string[];
  /** The scene that fits this text and no other of its table; left out when none fits. */
  readonly pictures?: readonly [string, string];
  /** The first asks for something the text names; the second where, when, why, for whom or how. */
  readonly questions: readonly [PassageQuestion, PassageQuestion];
  /** Of a story: the sentence that tells all of it, and two that are only half right. */
  readonly idea?: { readonly right: string; readonly wrong: readonly [string, string] };
  /** Of a story: what happens, in its order. */
  readonly events?: readonly string[];
  /** Of a paragraph: what it says in other words, and the same with one detail changed. */
  readonly says?: { readonly right: string; readonly wrong: string };
}
