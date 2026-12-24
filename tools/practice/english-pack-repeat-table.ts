// What a child meets who plays one English stage again and again with the book's pack loaded: how
// many different questions, and how many of them came back within five runs. Numbers and stage
// names only, never a question's text.
import type { EnglishBook } from '../../src/english/english-books';
import type { EnglishItem } from '../../src/english/english-types';
import { type BookPack, drawWithBookPack } from './english-draw-with-book-pack';
import { simulateEnglishStageRuns } from './english-repeat-run-simulator';
import { REPEAT_WINDOW } from './repeat-metrics';

export const PACK_REPORT_RUNS = 20;

export interface EnglishPackStageRow {
  readonly book: string;
  readonly stage: number;
  readonly title: string;
  /** Rounds played, letter tracing left out: tracing a letter again is on purpose. */
  readonly rounds: number;
  /** Rounds that played one of the book's own items. */
  readonly fromBook: number;
  readonly distinct: number;
  /** Rounds whose question had already come in the five runs before. */
  readonly again: number;
}

/** Boards that lay the same few words out anew are no new question. */
const SAME_WORDS_AGAIN: ReadonlySet<string> = new Set([
  'match-pairs',
  'word-search',
  'same-initial-sound',
]);

/** What makes a question different to a child; null for a board that never counts as new. */
export function questionOf(item: EnglishItem, fingerprint: number): string | null {
  if (SAME_WORDS_AGAIN.has(item.kind)) return null;
  // One statement with other pictures is still the same statement.
  return item.kind === 'true-false' || item.kind === 'value-check'
    ? `${item.kind}|${item.sentence}`
    : `${item.kind}|${fingerprint}`;
}

export function englishPackStageRow(
  book: EnglishBook,
  stage: number,
  pack: BookPack,
  runs = PACK_REPORT_RUNS,
): EnglishPackStageRow {
  const draw = drawWithBookPack(pack, stage);
  const items: EnglishItem[] = [];
  const played = simulateEnglishStageRuns(book, stage, runs, (input) => {
    const item = draw(input);
    items.push(item);
    return item;
  });
  const questions = new Set<string>();
  let rounds = 0;
  let fromBook = 0;
  let again = 0;
  let at = 0;
  played.forEach((run, r) => {
    const recent = new Set(played.slice(Math.max(0, r - REPEAT_WINDOW), r).flat());
    for (const fingerprint of run) {
      const item = items[at++] as EnglishItem;
      const question = questionOf(item, fingerprint);
      if (question !== null) questions.add(question);
      if (item.kind === 'trace-letter') continue;
      rounds += 1;
      if (item.source === 'pack') fromBook += 1;
      if (recent.has(fingerprint)) again += 1;
    }
  });
  const title = book.unitForStage(stage).title;
  return { book: book.id, stage, title, rounds, fromBook, distinct: questions.size, again };
}

const percent = (part: number, whole: number): string =>
  `${whole === 0 ? 0 : Math.round((part / whole) * 100)}%`;

const cells = (label: string, rows: readonly EnglishPackStageRow[]): string => {
  const sum = (of: (row: EnglishPackStageRow) => number): number =>
    rows.reduce((total, row) => total + of(row), 0);
  const rounds = sum((row) => row.rounds);
  const fromBook = percent(
    sum((row) => row.fromBook),
    rounds,
  );
  return `| ${label} | ${rounds} | ${sum((row) => row.distinct)} | ${percent(
    sum((row) => row.again),
    rounds,
  )} | ${fromBook} |`;
};

/** The rows as Markdown: one line per book, then one per stage. */
export function englishPackReport(rows: readonly EnglishPackStageRow[]): string {
  const head = ['Rounds', 'Different questions', 'Met within 5 runs', "The book's own"];
  const table = (first: string, lines: readonly string[]): string =>
    [`| ${[first, ...head].join(' | ')} |`, `|${'---|'.repeat(head.length + 1)}`, ...lines].join(
      '\n',
    );
  const books = [...new Set(rows.map((row) => row.book))];
  const perBook = books.map((id) =>
    cells(
      id,
      rows.filter((row) => row.book === id),
    ),
  );
  const perStage = rows.map((row) => cells(`${row.book} ${row.stage} ${row.title}`, [row]));
  return `${table('Book', perBook)}\n\n${table('Stage', perStage)}\n`;
}
