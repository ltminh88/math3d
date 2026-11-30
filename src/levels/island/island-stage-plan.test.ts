// Stage plan for the island (Phase 1A, pure): count + block starts + gate
// constants, pinned against the book the run reads — after a content append
// the plan must move with the table, or this test fails (not the child's run).
import { describe, expect, it } from 'vitest';
import { ENGLISH_UNITS } from '../../english/content/units';
import { ENGLISH_BOOKS } from '../../english/english-books';
import type { EnglishUnit } from '../../english/english-types';
import {
  ISLAND_BLOCK_STARTS,
  ISLAND_LEGACY_STAGES,
  ISLAND_STAGES,
  ISLAND_UNLOCK_STARS,
} from './island-stage-plan';

/** First stage of each block, derived from the unit table's `block` changes. */
function blockStartsOf(units: readonly EnglishUnit[]): number[] {
  const starts: number[] = [];
  const UNSET = Symbol('unset');
  let prev: string | undefined | typeof UNSET = UNSET;
  for (const unit of units) {
    if (prev === UNSET || unit.block !== prev) starts.push(unit.stage);
    prev = unit.block;
  }
  return starts;
}

describe('island stage plan', () => {
  it('counts the book stages', () => {
    expect(ISLAND_STAGES).toBe(ENGLISH_BOOKS.cec.stages);
    expect(ISLAND_STAGES).toBe(ENGLISH_UNITS.length);
  });

  it('starts one block per `block` change in the unit table', () => {
    expect(ISLAND_BLOCK_STARTS).toEqual(blockStartsOf(ENGLISH_UNITS));
  });

  it('keeps the 1-star gate for stages 1–8 and needs 2 stars after', () => {
    expect(ISLAND_LEGACY_STAGES).toBe(8);
    expect(ISLAND_UNLOCK_STARS).toBe(2);
  });
});
