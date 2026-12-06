// English repeat report (question-bank E1, E2): one row per stage from 10 replayed
// runs — in-run repeats (and how many of them no draw can avoid: a slot drawn
// more often than it has questions), repeats against the previous 5 runs, and
// whether the stage's pool is smaller than its rounds (distinct items over all
// 10 runs). Only numbers and stage ids: no item text, no pack.
import { LOOK_WB_READY_STAGES } from '../../src/english/content/look-wb/look-wb-stage-table';
import { ENGLISH_BOOKS, type EnglishBook } from '../../src/english/english-books';
import {
  type EnglishDraw,
  type EnglishDrawInput,
  generateDraw,
  simulateEnglishStageRuns,
} from './english-repeat-run-simulator';
import { forcedInRunRepeats } from './english-repeat-slot-pool';
import { REPEAT_SEED, REPEAT_WINDOW, recordRuns } from './repeat-metrics';

export const ENGLISH_REPEAT_RUNS = 10;

export interface EnglishStageRow {
  readonly book: string;
  readonly stage: number;
  readonly title: string;
  readonly kind: string;
  readonly rounds: number;
  readonly items: number;
  readonly inRun: number;
  readonly runsWithInRun: number;
  /** In-run repeats no draw can avoid (slot drawn more often than its pool). */
  readonly forcedInRun: number;
  readonly seenPrev: number;
  readonly seenPct: number;
  readonly distinct: number;
  readonly poolBelowRounds: boolean;
}

export function englishStageRow(
  book: EnglishBook,
  stage: number,
  draw: EnglishDraw = generateDraw,
): EnglishStageRow {
  const slots: EnglishDrawInput[] = [];
  const recording: EnglishDraw = (input) => {
    slots.push(input);
    return draw(input);
  };
  const runs = simulateEnglishStageRuns(book, stage, ENGLISH_REPEAT_RUNS, recording);
  const records = recordRuns(runs.map((run) => run.map(String)));
  const items = records.reduce((a, r) => a + r.items.length, 0);
  const seenPrev = records.reduce((a, r) => a + r.seenInPreviousRuns, 0);
  const distinct = new Set(runs.flat()).size;
  const rounds = book.roundsFor(stage);
  let forcedInRun = 0;
  for (let r = 0; r < runs.length; r++) {
    forcedInRun += forcedInRunRepeats(slots.slice(r * rounds, (r + 1) * rounds));
  }
  const unit = book.unitForStage(stage);
  return {
    book: book.id,
    stage,
    title: unit.title,
    kind: unit.kind ?? 'unit',
    rounds,
    items,
    inRun: records.reduce((a, r) => a + r.inRunRepeats, 0),
    runsWithInRun: records.filter((r) => r.inRunRepeats > 0).length,
    forcedInRun,
    seenPrev,
    seenPct: items === 0 ? 0 : Math.round((seenPrev / items) * 1000) / 1000,
    distinct,
    poolBelowRounds: distinct < rounds,
  };
}

const stagesOf = (book: EnglishBook): number[] =>
  book.id === 'look-wb'
    ? [...LOOK_WB_READY_STAGES]
    : Array.from({ length: book.stages }, (_, i) => i + 1);

interface GroupRow {
  readonly group: string;
  readonly stages: number;
  readonly items: number;
  readonly inRun: number;
  readonly stagesWithInRun: number;
  readonly forcedInRun: number;
  /** Stages with an in-run repeat the draw could have avoided. */
  readonly stagesWithAvoidable: number;
  readonly seenPrev: number;
  readonly seenPct: number;
  readonly poolBelowRounds: number;
}

function groupRows(rows: readonly EnglishStageRow[]): GroupRow[] {
  const groups = new Map<string, EnglishStageRow[]>();
  for (const r of rows) {
    for (const g of [`${r.book} (all)`, `${r.book} ${r.kind}`]) {
      groups.set(g, [...(groups.get(g) ?? []), r]);
    }
  }
  return [...groups].map(([group, rs]) => {
    const items = rs.reduce((a, r) => a + r.items, 0);
    const seenPrev = rs.reduce((a, r) => a + r.seenPrev, 0);
    return {
      group,
      stages: rs.length,
      items,
      inRun: rs.reduce((a, r) => a + r.inRun, 0),
      stagesWithInRun: rs.filter((r) => r.inRun > 0).length,
      forcedInRun: rs.reduce((a, r) => a + r.forcedInRun, 0),
      stagesWithAvoidable: rs.filter((r) => r.inRun > r.forcedInRun).length,
      seenPrev,
      seenPct: items === 0 ? 0 : Math.round((seenPrev / items) * 1000) / 1000,
      poolBelowRounds: rs.filter((r) => r.poolBelowRounds).length,
    };
  });
}

const pct = (x: number): string => `${(x * 100).toFixed(1)}%`;

export interface EnglishReportLabel {
  /** Heading word: `before` (E1) or `after` (E2). */
  readonly name: string;
  /** How the draw picks an item, for the header sentence. */
  readonly drawText: string;
}

const BEFORE: EnglishReportLabel = {
  name: 'before',
  drawText: "today's draw (`generateItem`, no pack)",
};

export function buildEnglishRepeatReport(
  draw: EnglishDraw = generateDraw,
  label: EnglishReportLabel = BEFORE,
): {
  md: string;
  json: string;
} {
  const books = [ENGLISH_BOOKS.cec, ENGLISH_BOOKS.look, ENGLISH_BOOKS['look-wb']];
  const rows = books.flatMap((book) => stagesOf(book).map((s) => englishStageRow(book, s, draw)));
  const groups = groupRows(rows);
  const md = [
    `# English repeat ${label.name} (question-bank E1/E2)`,
    '',
    `Replayed with seed ${REPEAT_SEED} + stage: ${ENGLISH_REPEAT_RUNS} runs per stage, the game's planner (script or Leitner + review from past the legacy stages, seed = run number, the session stamped on played skills) and ${label.drawText}. Synthetic profile: every skill attempted once, boxes spread 1-5, every round answered right. In-run = a draw whose fingerprint already showed in the same run; forced = in-run repeats no draw can avoid (a slot, skill + kind + unit + tier, drawn more often in a run than the distinct questions it made in 400 samples). Seen = distinct items of a run that showed in any of the previous ${REPEAT_WINDOW} runs, over all items. Pool < rounds = fewer distinct items in all ${ENGLISH_REPEAT_RUNS} runs than one run's rounds (allowed repeat).`,
    '',
    '## By group',
    '',
    '| group | stages | items | in-run | forced | stages with in-run | stages with avoidable | seen prev 5 | seen % | pool < rounds |',
    '|---|---|---|---|---|---|---|---|---|---|',
    ...groups.map(
      (g) =>
        `| ${g.group} | ${g.stages} | ${g.items} | ${g.inRun} | ${g.forcedInRun} | ${g.stagesWithInRun} | ${g.stagesWithAvoidable} | ${g.seenPrev} | ${pct(g.seenPct)} | ${g.poolBelowRounds} |`,
    ),
    '',
    '## By stage',
    '',
    '| book | stage | title | kind | rounds | in-run | forced | runs with in-run | seen prev 5 | seen % | distinct | pool < rounds |',
    '|---|---|---|---|---|---|---|---|---|---|---|---|',
    ...rows.map(
      (r) =>
        `| ${r.book} | ${r.stage} | ${r.title} | ${r.kind} | ${r.rounds} | ${r.inRun} | ${r.forcedInRun} | ${r.runsWithInRun} | ${r.seenPrev} | ${pct(r.seenPct)} | ${r.distinct} | ${r.poolBelowRounds ? 'yes' : ''} |`,
    ),
    '',
  ].join('\n');
  return {
    md,
    json: JSON.stringify({ seed: REPEAT_SEED, runs: ENGLISH_REPEAT_RUNS, groups, rows }, null, 2),
  };
}
