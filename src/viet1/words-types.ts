// One word of the table: the word, a phrase a child says it in, its picture if it has one, and
// the other words that picture can be called (never in one question with this word).
export interface VietWord {
  readonly word: string;
  readonly phrase: string;
  readonly picture?: string;
  readonly alsoCalled?: readonly string[];
}
