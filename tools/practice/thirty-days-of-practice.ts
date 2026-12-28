// Thirty days of a fake child (R1198 item l): each day one daily run and one stage,
// for three children — 90% first-try correct, 70%, and weak at exactly one skill
// (30% there, 90% elsewhere). The daily set is the game's own planner with both
// English gates open; the stage rotates through the twelve gates in map order,
// its rounds and skill pool from each gate's stage plan, least-attempted first.
// A miss is one wrong pick then the right answer, no hints, fast enough to move
// the box: a clean answer pays 5 coins and steps the box up, a second-try answer
// pays 2 and steps it down (scoring.ts / session-recorder.ts). The daily finish
// pays its 10, a gate's first clear its 10, English in E coins, maths in T.
// The starting child has attempted every catalog skill once, boxes spread 1-5,
// all due on day 0 (syntheticDailyStats); table facts are not in the pool.
import type { EnglishSkillId } from '../../src/english/english-types';
import { dailySeed, planDailySet } from '../../src/learning/daily-planner';
import { DAILY_FINISH_COINS } from '../../src/learning/daily-streak';
import { skillKey } from '../../src/learning/fact-key';
import type { FactStat } from '../../src/learning/learning-types';
import { COINS_PER_CORRECT, REWARD_SECOND_TRY_COINS } from '../../src/learning/scoring';
import { mulberry32, type Rng } from '../../src/learning/seeded-rng';
import { SKILL_CATALOG } from '../../src/learning/skill-catalog';
import { chooseReasoningSkill } from '../../src/levels/shared/reasoning-round-slot';
import { drawDailyEnglishItem } from '../../src/ui/english/english-daily-item-draw';
import { REPEAT_SEED } from './repeat-metrics';
import { syntheticDailyStats } from './repeat-run-simulators';
import { createFreshDraw, signatureOfKey } from './repeat-sim-draws';
import { GATES, type Gate } from './thirty-days-gates';

export const START_DAY = 20000;
export const DAYS = 30;
const FIRST_CLEAR_COINS = 10;
const isEnglish = (id: string): boolean => id.startsWith('en-');

export interface ChildKind {
  readonly name: string;
  /** First-try-correct probability for a skill id. */
  readonly p: (skillId: string) => number;
}
export const CHILDREN: readonly ChildKind[] = [
  { name: '90%', p: () => 0.9 },
  { name: '70%', p: () => 0.7 },
  { name: 'weak add-4digit', p: (id) => (id === 'add-4digit' ? 0.3 : 0.9) },
];

export interface RunTally {
  items: number;
  fresh: number;
  seenAgain: number;
  coinsT: number;
  coinsE: number;
}
const emptyRun = (): RunTally => ({ items: 0, fresh: 0, seenAgain: 0, coinsT: 0, coinsE: 0 });

export interface ChildResult {
  readonly name: string;
  readonly daily: RunTally;
  readonly stage: RunTally;
  /** Skill id -> times asked in the 30 days (daily + stage). */
  readonly asked: ReadonlyMap<string, number>;
  readonly askedDaily: ReadonlyMap<string, number>;
  /** Day numbers (1-based) each skill was asked on, for the weak-skill return. */
  readonly askedOn: ReadonlyMap<string, readonly number[]>;
  readonly coinsPerDay: readonly { t: number; e: number }[];
}

export function simulateChild(child: ChildKind, seed = REPEAT_SEED): ChildResult {
  const skillIds = SKILL_CATALOG.map((s) => s.id);
  const stats = syntheticDailyStats(skillIds, START_DAY);
  const rng = mulberry32(seed);
  const draw = createFreshDraw();
  const englishSeen = new Map<string, number[]>();
  const seenSignatures = new Set<string>();
  const asked = new Map<string, number>();
  const askedDaily = new Map<string, number>();
  const askedOn = new Map<string, number[]>();
  const daily = emptyRun();
  const stage = emptyRun();
  const coinsPerDay: { t: number; e: number }[] = [];
  const visits = new Map<string, number>();

  const answer = (
    id: string,
    signature: string,
    day: number,
    run: RunTally,
    inDaily: boolean,
  ): void => {
    const key = skillKey(id);
    const stat = stats[key] as FactStat;
    const clean = rng() < child.p(id);
    stat.attempts += clean ? 1 : 2;
    stat.correct += 1;
    stat.box = clean ? Math.min(5, stat.box + 1) : Math.max(1, stat.box - 1);
    stat.lastSeenAt = (START_DAY + day) * 86_400_000 + 12 * 3_600_000;
    run.items += 1;
    if (seenSignatures.has(signature)) run.seenAgain += 1;
    else {
      run.fresh += 1;
      seenSignatures.add(signature);
    }
    const coins = clean ? COINS_PER_CORRECT : REWARD_SECOND_TRY_COINS;
    if (isEnglish(id)) run.coinsE += coins;
    else run.coinsT += coins;
    asked.set(id, (asked.get(id) ?? 0) + 1);
    if (inDaily) askedDaily.set(id, (askedDaily.get(id) ?? 0) + 1);
    const days = askedOn.get(id) ?? [];
    if (days.at(-1) !== day + 1) days.push(day + 1);
    askedOn.set(id, days);
  };

  const signatureFor = (id: string, runRng: Rng, shown: number[]): string => {
    if (!isEnglish(id)) return signatureOfKey(skillKey(id), stats, runRng, draw);
    const seen = englishSeen.get(id) ?? [];
    const { fingerprint } = drawDailyEnglishItem(
      id as EnglishSkillId,
      (stats[skillKey(id)] as FactStat).box,
      runRng,
      seen,
      [],
      shown,
    );
    seen.push(fingerprint);
    englishSeen.set(id, seen);
    shown.push(fingerprint);
    return `en:${fingerprint}`;
  };

  for (let day = 0; day < DAYS; day++) {
    const today = START_DAY + day;
    const before = { t: daily.coinsT + stage.coinsT, e: daily.coinsE + stage.coinsE };
    const seedToday = dailySeed(today, 'thirty-days');
    const keys = planDailySet({
      stats,
      today,
      seed: seedToday,
      islandUnlocked: true,
      lookUnlocked: true,
    });
    const runRng = mulberry32(seedToday ^ 0x9e3779b9);
    const shown: number[] = [];
    for (const key of keys) {
      const id = key.slice(3);
      answer(id, signatureFor(id, runRng, shown), day, daily, true);
    }
    draw.endRun();
    daily.coinsT += DAILY_FINISH_COINS;

    const gate = GATES[day % GATES.length] as Gate;
    const visit = (visits.get(gate.id) ?? 0) + 1;
    visits.set(gate.id, visit);
    const pool = gate.skills(stats, visit, rng);
    const stageShown: number[] = [];
    for (let round = 0; round < gate.rounds; round++) {
      const id = gate.planned
        ? (pool[round] as string)
        : chooseReasoningSkill(stats, pool.length > 0 ? pool : skillIds);
      if (!id) break;
      answer(id, signatureFor(id, rng, stageShown), day, stage, false);
    }
    draw.endRun();
    if (visit === 1) {
      if (gate.id === 'island' || gate.id === 'look') stage.coinsE += FIRST_CLEAR_COINS;
      else stage.coinsT += FIRST_CLEAR_COINS;
    }
    coinsPerDay.push({
      t: daily.coinsT + stage.coinsT - before.t,
      e: daily.coinsE + stage.coinsE - before.e,
    });
  }
  return { name: child.name, daily, stage, asked, askedDaily, askedOn, coinsPerDay };
}

export const ALL_SKILL_IDS: readonly string[] = SKILL_CATALOG.map((s) => s.id);
export const familyOf = (id: string): string =>
  SKILL_CATALOG.find((s) => s.id === id)?.family ?? '?';
