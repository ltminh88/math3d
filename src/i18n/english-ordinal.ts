/** 1st, 2nd, 3rd, 4th, 11th, 21st: a day of the month or a place in a row as English says it. */
export function englishOrdinal(place: number): string {
  const ending = ['th', 'st', 'nd', 'rd'][place % 10] ?? 'th';
  return `${place}${place > 10 && place < 14 ? 'th' : ending}`;
}
