// The books the English repeat meter replays, in report order, and the stages
// each book contributes: every stage, except a book that opens stage by stage
// contributes only its ready stages. A new book joins the meter by adding a row
// here, so the report never changes just because a book was registered.
import { LOOK_EX_READY_STAGES } from '../../src/english/content/look-ex/look-ex-stage-table';
import { LOOK_WB_READY_STAGES } from '../../src/english/content/look-wb/look-wb-stage-table';
import { ENGLISH_BOOKS, type EnglishBook } from '../../src/english/english-books';

export interface EnglishReportBook {
  readonly book: EnglishBook;
  readonly stages: readonly number[];
}

const everyStage = (book: EnglishBook): number[] =>
  Array.from({ length: book.stages }, (_, i) => i + 1);

export const ENGLISH_REPORT_BOOKS: readonly EnglishReportBook[] = [
  { book: ENGLISH_BOOKS.cec, stages: everyStage(ENGLISH_BOOKS.cec) },
  { book: ENGLISH_BOOKS.look, stages: everyStage(ENGLISH_BOOKS.look) },
  { book: ENGLISH_BOOKS['look-wb'], stages: LOOK_WB_READY_STAGES },
  { book: ENGLISH_BOOKS['look-ex'], stages: LOOK_EX_READY_STAGES },
];

export const stagesOf = (book: EnglishBook): readonly number[] =>
  ENGLISH_REPORT_BOOKS.find((row) => row.book.id === book.id)?.stages ?? everyStage(book);
