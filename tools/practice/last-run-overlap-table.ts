// Last-run overlap report: one row per lesson ("Ôn theo bài"), daily ("Luyện tập
// hôm nay"), map level and English stage — how much of a run the run right before
// already had ("Trùng lượt trước") and how much of that a small pool forces
// ("Bắt buộc") — and each map stage played again. Fresh draw on every path, like
// the game today. Only numbers and ids: no item text, no pack.
import { ENGLISH_BOOKS } from '../../src/english/english-books';
import { ALL_LESSONS } from '../../src/learning/kntt-lesson-index';
import { SKILL_CATALOG } from '../../src/learning/skill-catalog';
import { CITY_REASONING_SKILLS } from '../../src/levels/city/city-stage-plan';
import { FIELD_REASONING_SKILLS } from '../../src/levels/field/field-stage-plan';
import { FOREST_REASONING_SKILLS } from '../../src/levels/forest/forest-stage-plan';
import { GARDEN_ADD_SUB_SKILLS } from '../../src/levels/garden/garden-add-sub-slots';
import { TOWER_REASONING_SKILLS } from '../../src/levels/tower/tower-stage-plan';
import { stagesOf } from './english-repeat-report-books';
import { ENGLISH_REPEAT_RUNS, englishStageRow } from './english-repeat-report-table';
import { freshDraw } from './english-repeat-run-simulator';
import { forcedCells, forcedOverlapPerRun, lastRunShare } from './last-run-overlap';
import { STAGE_LEVELS, simulateStageReplays } from './level-stage-replay-sim';
import { mathGroupOf, POOL_STOP, skillPool } from './math-skill-pool-groups';
import { REPEAT_SEED, type RunRecord } from './repeat-metrics';
import {
  simulateDailyDays,
  simulateDailyReplay,
  simulateLessonRuns,
  simulateLevelRounds,
  syntheticDailyStats,
} from './repeat-run-simulators';

const LESSON_REPLAYS = 10;
const DAILY_DAYS = 30;
const LEVEL_ROUNDS = 50;
const STAGE_REPLAYS = 10;
const START_DAY = 20000;
const LEVELS = [
  { level: 'field', skills: FIELD_REASONING_SKILLS },
  { level: 'forest', skills: FOREST_REASONING_SKILLS },
  { level: 'city', skills: CITY_REASONING_SKILLS },
  { level: 'tower', skills: TOWER_REASONING_SKILLS },
  { level: 'garden', skills: GARDEN_ADD_SUB_SKILLS },
] as const;

export interface OverlapRow {
  readonly scope: 'lesson' | 'daily' | 'level' | 'english';
  readonly name: string;
  readonly runs: number;
  /** Items of runs 2..N. */
  readonly items: number;
  readonly overlap: number;
  readonly forced: number;
  readonly overlapPct: number;
  readonly forcedPct: number;
  readonly forcedCells: readonly string[];
  /** Table-fact pools used here (distinct key|form shown): phase 05 must reuse them. */
  readonly factPools?: Readonly<Record<string, number>>;
}

/** One math row. A group's pool is the larger of the sampled pool (skills) and
 * the distinct items the runs showed (table facts: only that). */
export function mathRow(scope: OverlapRow['scope'], name: string, rs: RunRecord[]): OverlapRow {
  const groups = rs.map((r) => r.items.map(mathGroupOf));
  const shown = new Map<string, Set<string>>();
  for (const r of rs) {
    for (const s of r.items) {
      const g = mathGroupOf(s);
      shown.set(g, (shown.get(g) ?? new Set()).add(s));
    }
  }
  const poolOf = (g: string): number => {
    const seen = shown.get(g)?.size ?? 0;
    return g.endsWith(' facts') ? seen : Math.max(seen, skillPool(g));
  };
  const share = lastRunShare(rs, forcedOverlapPerRun(groups, poolOf));
  const facts = [...shown.keys()].filter((g) => g.endsWith(' facts'));
  const factPools = Object.fromEntries(facts.map((g) => [g, poolOf(g)]));
  return {
    scope,
    name,
    runs: rs.length,
    ...share,
    forcedCells: forcedCells(groups, poolOf),
    factPools,
  };
}

function mathRows(): OverlapRow[] {
  const fresh = { freshDraw: true };
  const lessons = ALL_LESSONS.map((l) =>
    mathRow('lesson', `B${l.n} ${l.titleVi}`, simulateLessonRuns(l.n, LESSON_REPLAYS, fresh)),
  );
  const skills = SKILL_CATALOG.filter((s) => s.family !== 'english').map((s) => s.id);
  const stats = syntheticDailyStats(skills, START_DAY);
  const daily = [
    mathRow(
      'daily',
      `hôm nay (${DAILY_DAYS} ngày liền)`,
      simulateDailyDays(stats, DAILY_DAYS, { startDay: START_DAY, ...fresh }),
    ),
    mathRow(
      'daily',
      'hôm nay (chơi lại cùng ngày)',
      simulateDailyReplay(stats, { startDay: START_DAY }),
    ),
  ];
  const levels = LEVELS.map((l, i) =>
    mathRow('level', l.level, simulateLevelRounds(l.skills, LEVEL_ROUNDS, REPEAT_SEED + i, fresh)),
  );
  return [...lessons, ...daily, ...levels];
}

/** Every stage of the levels whose skill items draw fresh, played STAGE_REPLAYS times. */
const stageRows = (): OverlapRow[] =>
  Object.entries(STAGE_LEVELS).flatMap(([id, { definition }]) =>
    Array.from({ length: definition.stages }, (_, i) =>
      mathRow('level', `${id} chặng ${i + 1}`, simulateStageReplays(id, i + 1, STAGE_REPLAYS)),
    ),
  );

function englishRows(): OverlapRow[] {
  const books = Object.values(ENGLISH_BOOKS);
  return books.flatMap((book) =>
    stagesOf(book).map((stage) => {
      const r = englishStageRow(book, stage, freshDraw);
      return {
        scope: 'english' as const,
        name: `${r.book} ${r.stage} ${r.title}`,
        runs: ENGLISH_REPEAT_RUNS,
        items: r.rounds * (ENGLISH_REPEAT_RUNS - 1),
        overlap: r.lastRun,
        forced: r.forcedLast,
        overlapPct: r.lastRunPct,
        forcedPct: r.forcedLastPct,
        forcedCells: r.forcedLastSlots,
      };
    }),
  );
}

const avg = (rows: readonly OverlapRow[], f: (r: OverlapRow) => number): string => {
  const items = rows.reduce((a, r) => a + r.items, 0);
  return items === 0 ? '0.0' : ((rows.reduce((a, r) => a + f(r), 0) / items) * 100).toFixed(1);
};
const line = (r: OverlapRow): string =>
  `| ${r.scope} | ${r.name} | ${r.runs} | ${r.items} | ${r.overlap} | ${r.overlapPct.toFixed(1)}% | ${r.forcedPct.toFixed(1)}% |`;
const HEAD = [
  '| phạm vi | bài / chặng | lượt | câu (lượt 2..N) | trùng | Trùng lượt trước | Bắt buộc |',
  '|---|---|---|---|---|---|---|',
];

export function buildLastRunOverlapReport(sha: string): { md: string; json: string } {
  const rows = [...mathRows(), ...englishRows()];
  const stages = stageRows();
  const math = rows.filter((r) => r.scope !== 'english');
  const english = rows.filter((r) => r.scope === 'english');
  const top = (rs: readonly OverlapRow[]): OverlapRow[] =>
    [...rs].sort((a, b) => b.overlapPct - a.overlapPct || (a.name < b.name ? -1 : 1));
  const [topMath, topEnglish] = [top(math), top(english)];
  const avoidable = rows.filter((r) => r.overlap > r.forced).length;
  const forcedRows = rows.filter((r) => r.forcedCells.length > 0);
  const md = [
    '# Trùng với lượt trước — số đo nền (no-repeat phase 01)',
    '',
    `- Toán: trung bình ${avg(math, (r) => r.overlap)}% câu của một lượt đã có ở lượt liền trước (bắt buộc ${avg(math, (r) => r.forced)}%); nặng nhất ${topMath[0]?.name} ${topMath[0]?.overlapPct.toFixed(1)}%.`,
    `- Tiếng Anh: trung bình ${avg(english, (r) => r.overlap)}% (bắt buộc ${avg(english, (r) => r.forced)}%); nặng nhất ${topEnglish[0]?.name} ${topEnglish[0]?.overlapPct.toFixed(1)}%.`,
    `- ${avoidable}/${rows.length} dòng có trùng vượt mức bắt buộc (tránh được); ${forcedRows.length} dòng có ô kho nhỏ buộc phải trùng.`,
    '',
    `Đo trên commit \`${sha}\`, hạt giống ${REPEAT_SEED}, rút mới (fresh draw) ở mọi đường. Chưa có M6 (#207): đo lại sau khi M6 vào main. ${LESSON_REPLAYS} lượt mỗi bài, ${DAILY_DAYS} ngày hôm nay + chơi lại cùng ngày, ${LEVEL_ROUNDS} vòng mỗi màn (một câu mỗi vòng), ${ENGLISH_REPEAT_RUNS} lượt mỗi chặng tiếng Anh. Trùng lượt trước = số câu khác nhau của lượt đã có ở lượt liền trước, chia cho số câu của lượt 2..N. Bắt buộc = max(0, 2 × phần − kho) theo từng nhóm (toán: kỹ năng + bậc, kho lấy mẫu 2000 lần, dừng ở ${POOL_STOP}; phép bảng: số câu khác nhau (phép, cách hỏi) đã hiện, ghi ở factPools trong json — phase 05 phải dùng lại đúng các số này; tiếng Anh: tính đúng theo từng câu thay cho công thức — số câu khác nhau nhiều nhất của lượt trừ số câu nhiều nhất lấy được ngoài lượt trước, ghép mỗi ô với kho 400 mẫu của nó theo dấu vân tay, nên các bậc và kỹ năng anh em hỏi cùng câu dùng chung kho; gần đúng; kho lấy mẫu 400 lần có thể sót vài câu hiếm), phần và kho đều chặn ở kho.`,
    '',
    '## Top 15 trùng nhiều nhất — toán (bài, hôm nay, màn)',
    '',
    ...HEAD,
    ...topMath.slice(0, 15).map(line),
    '',
    '## Top 15 trùng nhiều nhất — tiếng Anh (chặng)',
    '',
    ...HEAD,
    ...topEnglish.slice(0, 15).map(line),
    '',
    '## Ô kho nhỏ (buộc phải trùng)',
    '',
    '| phạm vi | bài / chặng | ô (kho) |',
    '|---|---|---|',
    ...forcedRows.map(
      (r) => `| ${r.scope} | ${r.name} | ${r.forcedCells.join('; ').replaceAll('|', '\\|')} |`,
    ),
    '',
    '## Tất cả',
    '',
    ...HEAD,
    ...rows.map(line),
    '',
    '## Màn — chơi lại từng chặng',
    '',
    `Mỗi chặng ${STAGE_REPLAYS} lượt theo kế hoạch chặng của chính màn đó, chỉ đếm câu kỹ năng rút mới (vòng suy luận, ô cộng trừ của vườn, hang, chợ, pháo đài; thung lũng và xưởng không rút mới). \`seen\` giữ nguyên như lúc đầu, nên câu của lượt trước không nằm trong \`seen\` (bị câu nơi khác đẩy ra, hoặc lượt bỏ ngang chưa lưu). Không tính vào các số ở trên.`,
    '',
    ...HEAD,
    ...stages.map(line),
    '',
  ].join('\n');
  return { md, json: JSON.stringify({ sha, seed: REPEAT_SEED, rows, stages }, null, 2) };
}
