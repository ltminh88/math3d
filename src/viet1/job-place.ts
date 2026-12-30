/** Who works where. */
export interface JobPlace {
  readonly job: string;
  readonly place: string;
  /** Other places of the table where this person works too: never dealt on one card with it. */
  readonly alsoAt?: readonly string[];
}
