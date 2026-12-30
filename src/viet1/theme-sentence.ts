/** A theme sentence of stages 13–16, read with the sounds learned by its stage. */
export interface ThemeSentence {
  /** The cards in their right order, one word a card. */
  readonly cards: readonly string[];
  /** The scene, who and what: two pictures, each one emoji or `svg:<name>`; left out when
   * no scene fits and the words alone must decide. */
  readonly pictures?: readonly [string, string];
  /** The card asked about when one is missing, and two wrong words for it. */
  readonly asked: string;
  readonly wrong: readonly [string, string];
  /** Two people could change places ("bé" and "bạn"), so its cards are never dealt to order. */
  readonly manyOrders?: true;
  /** Where the matching card cuts the sentence: how many cards stand in its first half.
   * Left out when the sentence is never cut. */
  readonly cut?: number;
  /** Second halves of other sentences that this first half could take too; the two never
   * stand on one card. */
  readonly alsoTakes?: readonly string[];
}

/** A sentence of stage 16: something to do, or something not to do. No card is ever asked
 * about, so it carries no asked card and no wrong words. */
export interface DeedSentence {
  readonly cards: readonly string[];
  readonly pictures?: readonly [string, string];
  /** Whether doing what it says is right: "không nghịch dao" is, "nghịch dao" is not. */
  readonly good: boolean;
  /** What it is about; two sentences about the same thing make the closest pair. */
  readonly about: string;
}
