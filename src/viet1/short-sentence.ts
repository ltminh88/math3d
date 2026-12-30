/** A short sentence of stages 9 to 12, read with the sounds learned by its stage. */
export interface ShortSentence {
  /** The cards in their right order, one word a card. */
  readonly cards: readonly string[];
  /** Two pictures from the word tables that together fit this sentence and no other. */
  readonly pictures: readonly [string, string];
  /** The card asked about when one is missing or wrong; it carries a rhyme new to the stage. */
  readonly asked: string;
  /** Two wrong words for that card: the sentence no longer fits the pictures. */
  readonly wrong: readonly [string, string];
}
