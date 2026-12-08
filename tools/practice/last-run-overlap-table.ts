// Last-run overlap report (no-repeat plan, phase 01): one row per lesson
// ("Ôn theo bài"), daily ("Luyện tập hôm nay"), map level and English stage —
// how much of a run the run right before already had ("Trùng lượt trước") and
// how much of that a small pool forces ("Bắt buộc"). Fresh draw on every path,
// like the game today. Only numbers and ids: no item text, no pack.
import { ENGLISH_BOOKS } from '../../src/english/english-books';
import { ALL_LESSONS } from '../../src/learning/kntt-lesson-index';
import { SKILL_CATALOG } from '../../src/learning/skill-catalog';
import type { SkillTier } from '../../src/learning/skill-tiers';
import { CITY_REASONING_SKILLS } from '../../src/levels/city/city-stage-plan';
import { FIELD_REASONING_SKILLS } from '../../src/levels/field/field-stage-plan';
import { FOREST_REASONING_SKILLS } from '../../src/levels/forest/forest-stage-plan';
import { GARDEN_ADD_SUB_SKILLS } from '../../src/levels/garden/garden-add-sub-slots';
import { TOWER_REASONING_SKILLS } from '../../src/levels/tower/tower-stage-plan';
import { ENGLISH_REPEAT_RUNS, englishStageRow, stagesOf } from './english-repeat-report-table';
import { freshDraw } from './english-repeat-run-simulator';
import { forcedCells, forcedOverlapPerRun, lastRunShare } from './last-run-overlap';
import { countSkill } from './pool-counting';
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
const START_DAY = 20000;
/** Pools at or past this many distinct items never force an overlap here. */
const POOL_STOP = 100;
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

/** Pool group of a math signature: the table facts of one op, else skill + tier. */
export function mathGroupOf(signature: string): string {
  const [head = '', tier = ''] = signature.split('|');
  if (head.includes(':')) return `${head.split(':')[0]} facts`;
  return `${head}|${tier}`;
}

const skillPools = new Map<string, number>();
const skillPool = (group: string): number => {
  const known = skillPools.get(group);
  if (known !== undefined) return known;
  const [skill = '', tier = 't1'] = group.split('|');
  const opts = { draws: 2000, trials: 0, seed: REPEAT_SEED, stopAt: POOL_STOP };
  const n = countSkill(skill, Number(tier.slice(1)) as SkillTier, opts).distinct;
  skillPools.set(group, n);
  return n;
};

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

function englishRows(): OverlapRow[] {
  const books = [ENGLISH_BOOKS.cec, ENGLISH_BOOKS.look, ENGLISH_BOOKS['look-wb']];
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
    `Đo trên commit \`${sha}\`, hạt giống ${REPEAT_SEED}, rút mới (fresh draw) ở mọi đường. Chưa có M6 (#207): đo lại sau khi M6 vào main. ${LESSON_REPLAYS} lượt mỗi bài, ${DAILY_DAYS} ngày hôm nay + chơi lại cùng ngày, ${LEVEL_ROUNDS} vòng mỗi màn (một câu mỗi vòng), ${ENGLISH_REPEAT_RUNS} lượt mỗi chặng tiếng Anh. Trùng lượt trước = số câu khác nhau của lượt đã có ở lượt liền trước, chia cho số câu của lượt 2..N. Bắt buộc = max(0, 2 × phần − kho) theo từng nhóm (toán: kỹ năng + bậc, kho lấy mẫu 2000 lần, dừng ở ${POOL_STOP}; phép bảng: số câu khác nhau (phép, cách hỏi) đã hiện, ghi ở factPools trong json — phase 05 phải dùng lại đúng các số này; tiếng Anh: tính đúng theo từng câu thay cho công thức — số câu khác nhau nhiều nhất của lượt trừ số câu nhiều nhất lấy được ngoài lượt trước, ghép mỗi ô với kho 400 mẫu của nó theo dấu vân tay, nên các bậc và kỹ năng anh em hỏi cùng câu dùng chung kho; kho lấy mẫu có thể thiếu câu hiếm nên bắt buộc chỉ có thể hơi cao, không thấp hơn thật), phần và kho đều chặn ở kho.`,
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
  ].join('\n');
  return { md, json: JSON.stringify({ sha, seed: REPEAT_SEED, rows }, null, 2) };
}
