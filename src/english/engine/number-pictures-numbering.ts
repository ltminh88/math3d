// Number-pictures numbering (pure): the board is the list of picture indices in the order the child
// numbered them, so a picture's number is its place in the list plus one. Removing a picture
// from the list is what moves every higher number down by one.

/** Tap a picture: an unnumbered one gets the next number, a numbered one loses its number. */
export function tapPicture(board: readonly number[], picture: number): number[] {
  return board.includes(picture) ? board.filter((p) => p !== picture) : [...board, picture];
}

/** The 1-based number on a picture, or null when it has none. */
export function numberOfPicture(board: readonly number[], picture: number): number | null {
  const at = board.indexOf(picture);
  return at < 0 ? null : at + 1;
}

/** The pictures (by index) whose number differs from their place in `order`. */
export function misplacedPictures(order: readonly number[], board: readonly number[]): number[] {
  return order.filter((picture, place) => board[place] !== picture).sort((a, b) => a - b);
}

/** A board can be checked when every picture has a number and it is not the board just checked. */
export function canCheckBoard(
  board: readonly number[],
  pictureCount: number,
  lastChecked: readonly number[] | null,
): boolean {
  if (board.length !== pictureCount) return false;
  return lastChecked === null || board.some((picture, place) => lastChecked[place] !== picture);
}
