// Stage plan for the Look islet (Phase 1A, pure): count + block starts + gate
// constants, pinned against the book the run reads — after a content append
// the plan must move with the table, or this test fails (not the child's run).
import { describe, expect, it } from 'vitest';
import { ENGLISH_BOOKS } from '../../english/english-books';
import { LOOK_UNITS } from '../../english/content/look/look-units';
import type { EnglishUnit } from '../../english/english-types';
import {
  LOOK_BLOCK_STARTS,
  LOOK_LEGACY_STAGES,
  LOOK_STAGES,
  LOOK_UNLOCK_STARS,
} from './look-stage-plan';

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

describe('look stage plan', () => {
  it('counts the book stages', () => {
    expect(LOOK_STAGES).toBe(ENGLISH_BOOKS.look.stages);
    expect(LOOK_STAGES).toBe(LOOK_UNITS.length);
  });

  it('starts one block per `block` change in the unit table', () => {
    expect(LOOK_BLOCK_STARTS).toEqual(blockStartsOf(LOOK_UNITS));
  });

  it('keeps the 1-star gate for stages 1–8 and needs 2 stars after', () => {
    expect(LOOK_LEGACY_STAGES).toBe(8);
    expect(LOOK_UNLOCK_STARS).toBe(2);
  });
});
