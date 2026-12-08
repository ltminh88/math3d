// Realistic number ranges per story object and number tier (M6): the same table
// the compare/rounding stories and their realism test share, so a drawn number is
// always believable for what it counts. Tiers are the skill's number size
// (1 000 / 10 000 / 100 000); a context only lists the tiers it is used at.
// R333: large numbers belong to collectives (libraries, villages, stadiums), never
// to one child's own things.
export type NumberTier = 1000 | 10000 | 100000;

/** [min, max] a believable count for the object at that number tier. */
export const NUMBER_CONTEXTS: Readonly<
  Record<string, Partial<Record<NumberTier, readonly [number, number]>>>
> = {
  // A school library holds hundreds of books.
  books: { 1000: [100, 999] },
  // Exam numbers of students sitting next to each other: consecutive seats,
  // and a big exam can have up to 1000 candidates.
  examNumbers: { 1000: [100, 1000] },
  // The pages of a book: tier 1 opens as low as page 12, the tier-3 trio as
  // low as page 2, and a trio can reach page 1000.
  bookPages: { 1000: [2, 1000] },
  // A village (làng) has a few thousand people.
  villagePeople: { 10000: [1000, 9999] },
  // A stadium has at most about 50 000 seats (R358).
  stadiumSeats: { 100000: [10000, 50000] },
  // A ward (phường) has tens of thousands of people.
  wardPopulation: { 100000: [10000, 99999] },
} as const;
