// Every review stage's word search, 2000 seeds each, read by a scanner of its own (not the
// generator's `strayWords`): in all 8 directions no rude, unkind or Vietnamese vulgar word shows,
// each hidden word shows exactly once, and no other known word shows outside a hidden word.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import { WORD_SEARCH_GRID_SIZES } from '../../content/look-wb/look-wb-kind-support';
import { lookWbUnitForStage } from '../../content/look-wb/look-wb-units';
import type { WordSearchItem } from '../../english-types';
import { generateItem } from '../item-generators';
import { knownRealWords } from '../known-real-words';
import { WORD_SEARCH_BLOCKLIST } from '../word-search-blocklist';

const SEEDS = 2000;
const STAGES = Object.keys(WORD_SEARCH_GRID_SIZES).map(Number);
const DIRECTIONS = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
] as const;

/** Words a review found in generated grids, and Vietnamese vulgar words typed without accents. */
const MUST_BLOCK = [
  ...'nig wog coon paki gook dyke kike anus anal homo nude boob cunt porn rape wank arse turd pube'.split(
    ' ',
  ),
  ...'spic jap chink slut fuck shit dick cock tits sex gay'.split(' '),
  ...'dit buoi lon cac dcm dmm vcl dkm dml cmm deo cut'.split(' '),
];

interface Hit {
  readonly text: string;
  readonly cells: readonly number[];
}

/** Every straight run of 3+ letters in the grid, in all 8 directions. */
function allRuns(rows: readonly string[]): Hit[] {
  const size = rows.length;
  const out: Hit[] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      for (const [dr, dc] of DIRECTIONS) {
        let text = '';
        const cells: number[] = [];
        for (let rr = r, cc = c; rr >= 0 && cc >= 0 && rr < size && cc < size; rr += dr, cc += dc) {
          text += rows[rr]?.[cc];
          cells.push(rr * size + cc);
          if (text.length >= 3) out.push({ text, cells: [...cells] });
        }
      }
    }
  }
  return out;
}

function spanOf(w: WordSearchItem['words'][number], size: number): Set<number> {
  return new Set(
    [...w.word].map((_, i) => (w.across ? w.row * size + w.col + i : (w.row + i) * size + w.col)),
  );
}

describe('word-search grids, read by an independent scanner', () => {
  it('the blocklist holds every word the review found and the Vietnamese ones', () => {
    for (const word of MUST_BLOCK) expect(WORD_SEARCH_BLOCKLIST, word).toContain(word);
  });

  it(`${SEEDS} seeds per review stage: no blocked word, each target once, no stray known word`, () => {
    const blocked = new Set([...WORD_SEARCH_BLOCKLIST, ...MUST_BLOCK]);
    const known = new Set(knownRealWords());
    const problems: string[] = [];
    for (const stage of STAGES) {
      const unit = lookWbUnitForStage(stage);
      for (let seed = 0; seed < SEEDS; seed++) {
        const item = generateItem(
          'en-lwb-word-search',
          'word-search',
          1,
          unit,
          mulberry32(seed),
        ) as WordSearchItem;
        const size = item.rows.length;
        const spans = item.words.map((w) => spanOf(w, size));
        const inside = (cells: readonly number[]) =>
          spans.some((span) => cells.every((cell) => span.has(cell)));
        const targets = new Map(item.words.map((w) => [w.word, new Set<string>()]));
        for (const { text, cells } of allRuns(item.rows)) {
          targets.get(text)?.add([...cells].sort((x, y) => x - y).join(','));
          if (inside(cells)) continue;
          if (blocked.has(text) || known.has(text)) problems.push(`${stage}/${seed}: ${text}`);
        }
        for (const [word, copies] of targets) {
          if (copies.size !== 1) problems.push(`${stage}/${seed}: "${word}" ${copies.size}×`);
        }
      }
    }
    expect(problems.slice(0, 20)).toEqual([]);
  }, 60_000);
});
