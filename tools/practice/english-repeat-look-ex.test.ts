// The repeat meter covers the extra book too: one row per stage, all 57, and
// no stage repeats inside a run where its slot pools allow a fresh question.
// `LOOK_EX_REPORT=1` writes the four-book report into the extra-book plan.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ENGLISH_BOOKS } from '../../src/english/english-books';
import { ENGLISH_REPORT_BOOKS } from './english-repeat-report-books';
import { buildEnglishRepeatReport, englishStageRow } from './english-repeat-report-table';
import { freshDraw } from './english-repeat-run-simulator';

const AFTER = {
  name: 'after',
  drawText: "the game's fresh draw (`freshEnglishItem`, no pack)",
};

describe('English repeat meter, extra book', () => {
  it('lists every registered book in the meter table', () => {
    expect(ENGLISH_REPORT_BOOKS.map((r) => r.book.id).sort()).toEqual(
      Object.keys(ENGLISH_BOOKS).sort(),
    );
  });

  it('lists the extra book with all 57 stages', () => {
    const row = ENGLISH_REPORT_BOOKS.find((r) => r.book.id === 'look-ex');
    expect(row?.stages).toEqual(Array.from({ length: 57 }, (_, i) => i + 1));
  });

  it('reports a row for every extra-book stage, repeating only where forced', () => {
    const extra = Array.from({ length: 57 }, (_, i) =>
      englishStageRow(ENGLISH_BOOKS['look-ex'], i + 1, freshDraw),
    );
    expect(extra.map((r) => r.stage)).toEqual(Array.from({ length: 57 }, (_, i) => i + 1));
    expect(extra.filter((r) => r.inRun > r.forcedInRun)).toEqual([]);
  }, 120000);

  it.runIf(process.env.LOOK_EX_REPORT === '1')(
    'writes the four-book english-repeat-after report',
    () => {
      const report = buildEnglishRepeatReport(freshDraw, AFTER);
      const dir = join(
        process.cwd(),
        'plans/261217-1610-look1-extra-exercises-book-plus-30-percent/reports',
      );
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, 'english-repeat-after.md'), report.md);
      writeFileSync(join(dir, 'english-repeat-after.json'), `${report.json}\n`);
    },
    300000,
  );
});
