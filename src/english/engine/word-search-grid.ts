// Seeded word-search grid (pure): the words go left to right or top down on cells of their own,
// then random letters fill the rest. A grid is kept only when, read in any of the 8 directions,
// it hides no word it did not mean to: no second copy of a placed word, no other known word and
// no blocked word. A word inside a placed word is fine ("hell" in "shell"). A fill letter that
// spells such a word is drawn again; a word spelled by placed letters alone means a new layout.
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

const FILL_LETTERS = [...'abcdefghijklmnopqrstuvwxyz'];
const MAX_LAYOUTS = 200;
const MAX_REDRAWS = 120;
/** The shortest word a grid hides; a shorter line is never a word. */
export const MIN_WORD = 3;
const DIRECTIONS: readonly (readonly [number, number])[] = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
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

let unwanted: ReadonlySet<string> | null = null;
/** Words no grid may show by chance: every known word and every blocked word. */
const unwantedWords = (): ReadonlySet<string> => {
  unwanted ??= new Set([...knownRealWords(), ...WORD_SEARCH_BLOCKLIST]);
  return unwanted;
};

const rayCache = new Map<number, readonly (readonly number[])[]>();
/** Every straight line of 3+ cells from each cell, in all 8 directions. */
function rays(size: number): readonly (readonly number[])[] {
  const cached = rayCache.get(size);
  if (cached) return cached;
  const out: number[][] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      for (const [dr, dc] of DIRECTIONS) {
        const ray: number[] = [];
        for (let rr = r, cc = c; rr >= 0 && cc >= 0 && rr < size && cc < size; rr += dr, cc += dc)
          ray.push(rr * size + cc);
        if (ray.length >= MIN_WORD) out.push(ray);
      }
    }
  }
  rayCache.set(size, out);
  return out;
}

/** Which placement owns each cell (-1: a fill letter). */
function owners(placements: readonly GridPlacement[], size: number): Int8Array {
  const owner = new Int8Array(size * size).fill(-1);
  for (const [i, p] of placements.entries()) {
    for (const cell of placementCells(p, size)) owner[cell] = i;
  }
  return owner;
}

/** Each run of letters that spells an unwanted or placed word outside every placed word. */
function* strayRuns(letters: readonly string[], placements: readonly GridPlacement[]) {
  const size = Math.round(Math.sqrt(letters.length));
  const owner = owners(placements, size);
  const listed = unwantedWords();
  const placed = new Set(placements.map((p) => p.word));
  for (const ray of rays(size)) {
    let text = '';
    for (const [k, cell] of ray.entries()) {
      text += letters[cell];
      if (k + 1 < MIN_WORD || !(listed.has(text) || placed.has(text))) continue;
      const cells = ray.slice(0, k + 1);
      const first = owner[cells[0] as number] as number;
      if (first >= 0 && cells.every((c) => owner[c] === first)) continue;
      yield { text, cells };
    }
  }
}

/** Words the grid shows by chance (each once, in the order found), outside every placed word. */
export function strayWords(
  rows: readonly string[],
  placements: readonly GridPlacement[],
): string[] {
  const found = new Set<string>();
  for (const { text } of strayRuns([...rows.join('')], placements)) found.add(text);
  return [...found];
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

/** Fill letters around the placements, redrawing any fill letter of a stray word; null when a
 * stray word is spelled by placed letters alone or the redraws run out. */
function fillGrid(placements: readonly GridPlacement[], size: number, rng: Rng): string[] | null {
  const letters = Array.from({ length: size * size }, () => pick(rng, FILL_LETTERS));
  const owner = owners(placements, size);
  for (const p of placements) {
    for (const [i, cell] of placementCells(p, size).entries()) letters[cell] = p.word[i] as string;
  }
  for (let redraw = 0; redraw <= MAX_REDRAWS; redraw++) {
    const stray = strayRuns(letters, placements).next();
    if (stray.done)
      return Array.from({ length: size }, (_, r) =>
        letters.slice(r * size, (r + 1) * size).join(''),
      );
    const free = stray.value.cells.filter((cell) => owner[cell] === -1);
    if (free.length === 0) return null;
    for (const cell of free) letters[cell] = pick(rng, FILL_LETTERS);
  }
  return null;
}

export function buildWordSearchGrid(
  words: readonly string[],
  size: number,
  rng: Rng,
): WordSearchGrid {
  if (words.some((word) => word.length > size || !/^[a-z]+$/.test(word))) {
    throw new Error(`word-search: a word does not fit a ${size}×${size} grid`);
  }
  for (let attempt = 0; attempt < MAX_LAYOUTS; attempt++) {
    const placements = placeWords(words, size, rng);
    const rows = placements && fillGrid(placements, size, rng);
    if (placements && rows) return { rows, placements };
  }
  throw new Error(`word-search: no clean ${size}×${size} grid for ${words.join(', ')}`);
}
