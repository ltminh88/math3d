// Table facts for the Phase 8 forms: a × b with a from the tier's tables and b in
// 2..10, or the matching division (a × b) : a. The tables grow with the tier
// (T1: 2 and 5 as in B4, T2: 2–5, T3: 2–9 as in B9–B12), so a fresh skill never
// shows a table the child has not met in the earliest lesson that links it.
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';

export interface TableFact {
  readonly expr: string;
  readonly value: number;
  /** The first number shown (the factor or the dividend). */
  readonly first: number;
}

const TABLES: Readonly<Record<SkillTier, readonly number[]>> = {
  1: [2, 5],
  2: [2, 3, 4, 5],
  3: [2, 3, 4, 5, 6, 7, 8, 9],
};

export const tablesOfTier = (tier: SkillTier): readonly number[] => TABLES[tier];

export const mulFact = (a: number, b: number): TableFact => ({
  expr: `${a} × ${b}`,
  value: a * b,
  first: a,
});

export const divFact = (table: number, quotient: number): TableFact => ({
  expr: `${table * quotient} : ${table}`,
  value: quotient,
  first: table * quotient,
});

export function pickMulFact(rng: Rng, tier: SkillTier): TableFact {
  return mulFact(pick(rng, TABLES[tier]), randInt(rng, 2, 10));
}

/** A multiplication, or (when `withDiv`) a division half the time. */
export function pickTableFact(rng: Rng, tier: SkillTier, withDiv: boolean): TableFact {
  const table = pick(rng, TABLES[tier]);
  const other = randInt(rng, 2, 10);
  return withDiv && rng() < 0.5 ? divFact(table, other) : mulFact(table, other);
}

/** Every multiplication fact of the tier, for equal-value searches. */
export const allMulFacts = (tier: SkillTier): TableFact[] =>
  TABLES[tier].flatMap((a) => Array.from({ length: 9 }, (_, i) => mulFact(a, i + 2)));
