// What a tap on a word-search letter does, given the letter already marked (pure). A line shorter
// than the shortest hidden word only moves the mark, so fixing a wrong first letter next to the
// right one never spends a try.
import { MIN_WORD } from '../../english/engine/word-search-grid';

export type WordSearchTap = 'mark' | 'unmark' | 'check';

const sameLine = (a: number, b: number, size: number): boolean =>
  Math.floor(a / size) === Math.floor(b / size) || a % size === b % size;

export function wordSearchTap(start: number | null, cell: number, size: number): WordSearchTap {
  if (start === null || !sameLine(start, cell, size)) return 'mark';
  if (cell === start) return 'unmark';
  const span = Math.abs(cell - start) / (cell % size === start % size ? size : 1);
  return span + 1 < MIN_WORD ? 'mark' : 'check';
}
