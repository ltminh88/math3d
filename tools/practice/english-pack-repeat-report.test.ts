// English repeat meter with the book's pack loaded, as a child who unlocked the book plays it.
// The packs live only on the machine that built them, so the report writes itself on request:
//   ENGLISH_PACK_REPORT=<folder> [ENGLISH_PACK_DIR=<folder with pack-*.json>] npx vitest run
//     tools/practice/english-pack-repeat-report.test.ts [-t <book>]
// One file per book, counts and stage names only.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { englishItemFingerprint } from '../../src/english/engine/english-item-fingerprint';
import { generateItem } from '../../src/english/engine/item-generators';
import { ENGLISH_BOOKS } from '../../src/english/english-books';
import type { EnglishItem } from '../../src/english/english-types';
import { mulberry32 } from '../../src/learning/seeded-rng';
import { type BookPack, drawWithBookPack, readBookPack } from './english-draw-with-book-pack';
import { englishPackReport, englishPackStageRow, questionOf } from './english-pack-repeat-table';
import { ENGLISH_REPORT_BOOKS } from './english-repeat-report-books';
import { simulateEnglishStageRuns } from './english-repeat-run-simulator';

const { cec } = ENGLISH_BOOKS;
const STAGE = 1;

/** A made-up book item: a letter question about a word no word bank holds. */
function madeUp(word: string, skillId: 'en-letters-a-d' | 'en-letters-e-h'): EnglishItem {
  const stage = skillId === 'en-letters-a-d' ? 1 : 2;
  const like = generateItem(skillId, 'letter-pick', 1, cec.unitForStage(stage), mulberry32(1));
  return { ...like, source: 'pack', prompt: word } as EnglishItem;
}

const PACK: BookPack = {
  items: ['abacus', 'badger', 'cactus'].map((word) => madeUp(word, 'en-letters-a-d')),
  itemStages: [STAGE, STAGE, STAGE],
};

describe('the English draw with a book pack', () => {
  it('plays every item of the book first and none twice, while own questions are left', () => {
    const draw = drawWithBookPack(PACK, STAGE);
    const letters: { fromBook: boolean; item: EnglishItem }[] = [];
    simulateEnglishStageRuns(cec, STAGE, 4, (input) => {
      const item = draw(input);
      if (input.planned.kind === 'letter-pick' && input.planned.skillId === 'en-letters-a-d')
        letters.push({ fromBook: item.source === 'pack', item });
      return item;
    });
    expect(letters.length).toBeGreaterThan(PACK.items.length);
    expect(letters.map((l) => l.fromBook)).toEqual(letters.map((_, i) => i < PACK.items.length));
    const book = letters.slice(0, PACK.items.length).map((l) => l.item);
    expect(new Set(book)).toEqual(new Set(PACK.items));
  });

  it('may play an item again in a later run, once everything was met', () => {
    const draw = drawWithBookPack(PACK, STAGE);
    let fromBook = 0;
    simulateEnglishStageRuns(cec, STAGE, 60, (input) => {
      const item = draw(input);
      if (item.source === 'pack') fromBook += 1;
      return item;
    });
    expect(fromBook).toBeGreaterThan(PACK.items.length);
  });

  it("never plays a later stage's item", () => {
    const later: BookPack = { items: PACK.items, itemStages: [2, 2, 2] };
    expect(englishPackStageRow(cec, STAGE, later, 4).fromBook).toBe(0);
  });
});

describe('the counts of one stage', () => {
  it('counts rounds, the ones from the book and what came back', () => {
    const row = englishPackStageRow(cec, STAGE, PACK, 4);
    expect(row).toMatchObject({ book: 'cec', stage: STAGE, rounds: 4 * cec.roundsFor(STAGE) });
    expect(row.fromBook).toBe(PACK.items.length);
    expect(row.distinct).toBeLessThanOrEqual(row.rounds);
    expect(row.again).toBeLessThan(row.rounds);
    expect(englishPackStageRow(cec, STAGE, PACK, 4)).toEqual(row);
  });

  it('takes one statement with other pictures for the same question', () => {
    const statement = { kind: 'true-false', sentence: 'It is a made-up cat.' } as EnglishItem;
    expect(questionOf(statement, 1)).toBe(questionOf(statement, 2));
    const letter = madeUp('abacus', 'en-letters-a-d');
    expect(questionOf(letter, 1)).not.toBe(questionOf(letter, 2));
    expect(questionOf({ kind: 'match-pairs' } as EnglishItem, 1)).toBeNull();
  });

  it('prints a line per book and per stage, without a word of the questions', () => {
    const rows = [1, 2].map((stage) => englishPackStageRow(cec, stage, PACK, 2));
    const report = englishPackReport(rows);
    expect(report.match(/^\| cec /gm)).toHaveLength(3);
    for (const word of ['abacus', 'badger', 'cactus']) expect(report).not.toContain(word);
  });
});

describe('the pack on this machine', () => {
  it('keeps a question at every stage that asks it, as the game does', () => {
    const dir = mkdtempSync(join(tmpdir(), 'english-pack-'));
    try {
      const [first, second] = PACK.items;
      const stages = { 1: { items: [first] }, 2: { items: [first, second] } };
      writeFileSync(join(dir, 'pack-cec.json'), JSON.stringify({ stages }));
      const pack = readBookPack(dir, 'cec');
      expect(pack?.items.map(englishItemFingerprint)).toEqual(
        [first, first, second].map((item) => englishItemFingerprint(item as EnglishItem)),
      );
      expect(pack?.itemStages).toEqual([1, 2, 2]);
      expect(readBookPack(dir, 'look')).toBeNull();
    } finally {
      rmSync(dir, { recursive: true });
    }
  });

  const out = process.env.ENGLISH_PACK_REPORT;
  it.runIf(out).each(ENGLISH_REPORT_BOOKS)(
    'writes the report of $book.id',
    ({ book, stages }) => {
      const pack = readBookPack(process.env.ENGLISH_PACK_DIR ?? '.english-pack', book.id);
      if (pack === null) throw new Error(`no pack of ${book.id} on this machine`);
      const rows = stages.map((stage) => englishPackStageRow(book, stage, pack));
      mkdirSync(out as string, { recursive: true });
      writeFileSync(
        join(out as string, `english-pack-repeat-${book.id}.md`),
        englishPackReport(rows),
      );
    },
    600_000,
  );
});
