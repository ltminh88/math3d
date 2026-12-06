// English repeat meter (question-bank E1): replays real English runs — the game's planner
// and draw — and counts repeats inside a run and against the previous 5 runs. Sample
// stages run here; `REPEAT_REPORT=1` writes the whole-book "before" report.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LOOK_WB_READY_STAGES } from '../../src/english/content/look-wb/look-wb-stage-table';
import { ENGLISH_BOOKS } from '../../src/english/english-books';
import { buildEnglishRepeatReport, englishStageRow } from './english-repeat-report-table';
import {
  type EnglishDraw,
  generateDraw,
  simulateEnglishStageRuns,
} from './english-repeat-run-simulator';

const { cec, look } = ENGLISH_BOOKS;
const lookWb = ENGLISH_BOOKS['look-wb'];

describe('simulateEnglishStageRuns', () => {
  it('replays the same runs for the same stage', () => {
    expect(simulateEnglishStageRuns(look, 9, 4)).toEqual(simulateEnglishStageRuns(look, 9, 4));
  });

  it.each([
    ['cec', 1, cec],
    ['cec', 12, cec],
    ['look', 9, look],
    ['look-wb', 2, lookWb],
  ] as const)('%s stage %i plays the stage rounds in every run', (_id, stage, book) => {
    const runs = simulateEnglishStageRuns(book, stage, 3);
    expect(runs).toHaveLength(3);
    for (const run of runs) expect(run).toHaveLength(book.roundsFor(stage));
  });

  it('plays a scripted look-wb stage slot by slot, through the draw it is given', () => {
    const unit = lookWb.unitForStage(2);
    const script = unit.script ?? [];
    expect(script.length).toBeGreaterThan(0);
    const kinds: string[] = [];
    const spy: EnglishDraw = (input) => {
      kinds.push(input.planned.kind);
      return generateDraw(input);
    };
    simulateEnglishStageRuns(lookWb, 2, 2, spy);
    const rounds = lookWb.roundsFor(2);
    const expected = Array.from({ length: rounds }, (_, i) => script[i % script.length]?.kind);
    expect(kinds).toEqual([...expected, ...expected]);
  });

  it('hands the draw the fingerprints of earlier rounds and earlier runs', () => {
    const seenSizes: number[] = [];
    const spy: EnglishDraw = (input) => {
      seenSizes.push(input.seen.length);
      return generateDraw(input);
    };
    simulateEnglishStageRuns(cec, 1, 2, spy);
    expect(seenSizes[0]).toBe(0);
    expect(Math.max(...seenSizes)).toBeGreaterThan(0);
  });
});

describe('English repeat rows (before E2)', () => {
  it('LOOK stage 12 "U1 Câu hỏi" repeats a question inside a run today', () => {
    expect(look.stageNames[11]).toBe('U1 Câu hỏi');
    const row = englishStageRow(look, 12);
    expect(row.inRun).toBeGreaterThan(0);
  });

  it('reports every CEC and LOOK stage and the open look-wb stages, the same twice', () => {
    const a = buildEnglishRepeatReport();
    const rows = JSON.parse(a.json).rows as { book: string }[];
    expect(rows.filter((r) => r.book === 'cec')).toHaveLength(cec.stages);
    expect(rows.filter((r) => r.book === 'look')).toHaveLength(look.stages);
    expect(rows.filter((r) => r.book === 'look-wb')).toHaveLength(LOOK_WB_READY_STAGES.length);
    expect(cec.stages).toBe(49);
    expect(look.stages).toBe(52);
    const b = buildEnglishRepeatReport();
    expect(b.md).toBe(a.md);
    expect(b.json).toBe(a.json);
  }, 120000);

  it.runIf(process.env.REPEAT_REPORT === '1')(
    'writes english-repeat-before.md and .json',
    () => {
      const report = buildEnglishRepeatReport();
      const dir = join(process.cwd(), 'plans/261206-1000-question-bank-plus-50-percent/reports');
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, 'english-repeat-before.md'), report.md);
      writeFileSync(join(dir, 'english-repeat-before.json'), `${report.json}\n`);
    },
    300000,
  );
});
