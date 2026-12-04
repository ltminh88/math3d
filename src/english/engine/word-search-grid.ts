// Seeded word-search grid (pure): the words go left to right or top down on cells of their own,
// then random letters fill the rest. A fill is kept only when the grid hides no word it did not
// mean to: no second copy of a placed word and no other bank word read across or down (either
// way), and no blocked word in any of the 8 directions. A word inside a placed word is fine.
import { pick, type Rng } from '../../learning/seeded-rng';
import { knownRealWords } from './known-real-words';
import { WORD_SEARCH_BLOCKLIST } from './word-search-blocklist';

export interface GridPlacement {
  readonly word: string;
  readonly row: number;
  readonly col: number;
  readonly across: boolean;
}

export interface WordSearchGrid {
  readonly rows: readonly string[];
  readonly placements: readonly GridPlacement[];
}

const FILL_LETTERS = 'abcdefghijklmnopqrstuvwxyz';
const MAX_FILLS = 400;
const MIN_WORD = 3;
const ACROSS_AND_DOWN: readonly (readonly [number, number])[] = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
];
const DIAGONALS: readonly (readonly [number, number])[] = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];

/** The cell indices (row × size + col) a placement covers, first letter first. */
export function placementCells(p: GridPlacement, size: number): number[] {
  return [...p.word].map((_, i) =>
    p.across ? p.row * size + p.col + i : (p.row + i) * size + p.col,
  );
}

/** The first and last cell of every hidden word, in the item's word order. */
export function wordSearchEnds(item: {
  readonly rows: readonly string[];
  readonly words: readonly GridPlacement[];
}): { from: number; to: number }[] {
  return item.words.map((w) => {
    const cells = placementCells(w, item.rows.length);
    return { from: cells[0] as number, to: cells[cells.length - 1] as number };
  });
}

let blocked: ReadonlySet<string> | null = null;
let bankAndBlocked: ReadonlySet<string> | null = null;
const blockedWords = (): ReadonlySet<string> => {
  blocked ??= new Set(WORD_SEARCH_BLOCKLIST);
  return blocked;
};
const bankAndBlockedWords = (): ReadonlySet<string> => {
  bankAndBlocked ??= new Set([...knownRealWords(), ...WORD_SEARCH_BLOCKLIST]);
  return bankAndBlocked;
};

/** Every straight run of 3+ letters going one way: its text and its cells. */
function* runs(rows: readonly string[], directions: readonly (readonly [number, number])[]) {
  const size = rows.length;
  for (const [dr, dc] of directions) {
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        let text = '';
        const cells: number[] = [];
        for (let k = 0; ; k++) {
          const [rr, cc] = [r + dr * k, c + dc * k];
          if (rr < 0 || cc < 0 || rr >= size || cc >= size) break;
          text += (rows[rr] as string)[cc];
          cells.push(rr * size + cc);
          if (k + 1 >= MIN_WORD) yield { text, cells: [...cells] };
        }
      }
    }
  }
}

/** Words the grid shows by chance (each once, in the order found), outside every placed word. */
export function strayWords(
  rows: readonly string[],
  placements: readonly GridPlacement[],
): string[] {
  const spans = placements.map((p) => new Set(placementCells(p, rows.length)));
  const inPlacedWord = (cells: readonly number[]) =>
    spans.some((span) => cells.every((cell) => span.has(cell)));
  const placed = new Set(placements.map((p) => p.word));
  const found: string[] = [];
  const scan = (directions: typeof DIAGONALS, words: ReadonlySet<string>, withPlaced: boolean) => {
    for (const { text, cells } of runs(rows, directions)) {
      const listed = words.has(text) || (withPlaced && placed.has(text));
      if (listed && !inPlacedWord(cells) && !found.includes(text)) found.push(text);
    }
  };
  scan(ACROSS_AND_DOWN, bankAndBlockedWords(), true);
  scan(DIAGONALS, blockedWords(), false);
  return found;
}

function placeWords(words: readonly string[], size: number, rng: Rng): GridPlacement[] | null {
  const taken = new Set<number>();
  const placements: GridPlacement[] = [];
  for (const word of [...words].sort((a, b) => b.length - a.length)) {
    const options: GridPlacement[] = [];
    for (const across of [true, false]) {
      for (let row = 0; row < size; row++) {
        for (let col = 0; col < size; col++) {
          const p = { word, row, col, across };
          if ((across ? col : row) + word.length > size) continue;
          if (placementCells(p, size).every((cell) => !taken.has(cell))) options.push(p);
        }
      }
    }
    if (options.length === 0) return null;
    const chosen = pick(rng, options);
    for (const cell of placementCells(chosen, size)) taken.add(cell);
    placements.push(chosen);
  }
  return placements;
}

function fillGrid(placements: readonly GridPlacement[], size: number, rng: Rng): string[] {
  const cells: string[] = Array.from({ length: size * size }, () => pick(rng, [...FILL_LETTERS]));
  for (const p of placements) {
    for (const [i, cell] of placementCells(p, size).entries()) cells[cell] = p.word[i] as string;
  }
  return Array.from({ length: size }, (_, r) => cells.slice(r * size, (r + 1) * size).join(''));
}

export function buildWordSearchGrid(
  words: readonly string[],
  size: number,
  rng: Rng,
): WordSearchGrid {
  if (words.some((word) => word.length > size || !/^[a-z]+$/.test(word))) {
    throw new Error(`word-search: a word does not fit a ${size}×${size} grid`);
  }
  for (let attempt = 0; attempt < MAX_FILLS; attempt++) {
    const placements = placeWords(words, size, rng);
    if (!placements) continue;
    const rows = fillGrid(placements, size, rng);
    if (strayWords(rows, placements).length === 0) return { rows, placements };
  }
  throw new Error(`word-search: no clean ${size}×${size} grid for ${words.join(', ')}`);
}
