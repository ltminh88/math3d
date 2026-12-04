import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../learning/seeded-rng';
import { WORD_SEARCH_BLOCKLIST } from './word-search-blocklist';
import {
  buildWordSearchGrid,
  type GridPlacement,
  placementCells,
  strayWords,
} from './word-search-grid';

const SETS: readonly { words: string[]; size: number }[] = [
  { words: ['pen', 'kite', 'drum', 'robot'], size: 6 },
  { words: ['bag', 'doll', 'train', 'ruler'], size: 6 },
  { words: ['dog', 'cat', 'duck', 'horse', 'school'], size: 7 },
  { words: ['shell', 'crab', 'sand', 'boat', 'turtle'], size: 7 },
];

const letterAt = (rows: readonly string[], cell: number): string =>
  (rows[Math.floor(cell / rows.length)] as string)[cell % rows.length] as string;

describe('word-search grid', () => {
  it('lays every word left to right or top down, on its own cells', () => {
    for (const { words, size } of SETS) {
      for (let seed = 0; seed < 100; seed++) {
        const { rows, placements } = buildWordSearchGrid(words, size, mulberry32(seed));
        expect(rows).toHaveLength(size);
        for (const row of rows) expect(row).toMatch(new RegExp(`^[a-z]{${size}}$`));
        expect(placements.map((p) => p.word).sort()).toEqual([...words].sort());
        const used = new Set<number>();
        for (const p of placements) {
          const cells = placementCells(p, size);
          expect(cells.map((c) => letterAt(rows, c)).join('')).toBe(p.word);
          const end = p.across ? p.col + p.word.length : p.row + p.word.length;
          expect(end).toBeLessThanOrEqual(size);
          for (const cell of cells) {
            expect(used.has(cell)).toBe(false);
            used.add(cell);
          }
        }
      }
    }
  });

  it('hides no extra copy of a word, no other bank word and no blocked word', () => {
    for (const { words, size } of SETS) {
      for (let seed = 0; seed < 300; seed++) {
        const { rows, placements } = buildWordSearchGrid(words, size, mulberry32(seed));
        expect(strayWords(rows, placements), `seed ${seed}`).toEqual([]);
      }
    }
  });

  it('the same seed gives the same grid; other seeds give other grids', () => {
    const { words, size } = SETS[0] as { words: string[]; size: number };
    const a = buildWordSearchGrid(words, size, mulberry32(7));
    expect(buildWordSearchGrid(words, size, mulberry32(7))).toEqual(a);
    const others = new Set(
      [8, 9, 10, 11].map((s) => buildWordSearchGrid(words, size, mulberry32(s)).rows.join('')),
    );
    expect(others.has(a.rows.join(''))).toBe(false);
    expect(others.size).toBe(4);
  });

  it('throws when a word cannot fit the grid', () => {
    expect(() => buildWordSearchGrid(['sharpener'], 6, mulberry32(1))).toThrow(/fit/);
  });
});

describe('stray word scan', () => {
  const pen: GridPlacement = { word: 'pen', row: 0, col: 0, across: true };
  const base = ['penqzj', 'vkwxqz', 'jqzvkw', 'xvkjqz', 'kwqzvj', 'zjvkwx'];
  const withRow = (index: number, row: string): string[] =>
    base.map((r, i) => (i === index ? row : r));

  it('passes a grid whose only word is the placed one', () => {
    expect(strayWords(base, [pen])).toEqual([]);
  });

  it('finds a second copy of a placed word, also on a diagonal', () => {
    expect(strayWords(withRow(3, 'xvkpen'), [pen])).toEqual(['pen']);
    const diagonal = ['penqzj', 'vkwxqz', 'jqzpkw', 'xvkjez', 'kwqzvn', 'zjvkwx'];
    expect(strayWords(diagonal, [pen])).toEqual(['pen']);
  });

  it('finds a bank word read backwards, down or on a diagonal', () => {
    expect(strayWords(withRow(2, 'jtacqw'), [pen])).toEqual(['cat']);
    const down = ['penqzj', 'vkwxdz', 'jqzvow', 'xvkjgz', 'kwqzvj', 'zjvkwx'];
    expect(strayWords(down, [pen])).toEqual(['dog']);
    const diagonal = ['penqzj', 'vkwxqz', 'jcqvkw', 'xvaqqz', 'kwqtvj', 'zjvkwx'];
    expect(strayWords(diagonal, [pen])).toEqual(['cat']);
  });

  it('finds a blocked word, even on a diagonal', () => {
    expect(WORD_SEARCH_BLOCKLIST).toContain('poo');
    const diagonal = ['penqzj', 'vpwxqz', 'jqovkw', 'xvkoqz', 'kwqzvj', 'zjvkwx'];
    expect(strayWords(diagonal, [pen])).toEqual(['poo']);
  });

  it('allows a word that sits inside a placed word ("hell" in "shell")', () => {
    const shell: GridPlacement = { word: 'shell', row: 0, col: 0, across: true };
    expect(strayWords(withRow(0, 'shellj'), [shell])).toEqual([]);
  });
});
