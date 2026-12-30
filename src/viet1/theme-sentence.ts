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
}
