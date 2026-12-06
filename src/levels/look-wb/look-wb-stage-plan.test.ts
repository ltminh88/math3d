// The workbook stage plan, pinned against the LOOK unit table: each workbook stage opens on the
// LOOK stage that closes the same unit (or the block review), so a LOOK content change that
// moves a unit's last stage fails here, not in the child's map.
import { describe, expect, it } from 'vitest';
import { LOOK_UNITS, lookUnitForStage } from '../../english/content/look/look-units';
import { LOOK_WB_UNITS } from '../../english/content/look-wb/look-wb-units';
import { ENGLISH_BOOKS } from '../../english/english-books';
import type { EnglishUnit } from '../../english/english-types';
import { LOOK_STAGES } from '../look/look-stage-plan';
import lookWbLevel from '.';
import {
  LOOK_WB_BLOCK_STARTS,
  LOOK_WB_PREREQ,
  LOOK_WB_PREREQ_STARS,
  LOOK_WB_STAGES,
} from './look-wb-stage-plan';

function blockStartsOf(units: readonly EnglishUnit[]): number[] {
  return units.filter((u, i) => i === 0 || u.block !== units[i - 1]?.block).map((u) => u.stage);
}

/** 'U1 Luyện từ' → 'U1', 'Starter Câu hỏi' → 'Starter'. */
const unitTag = (title: string): string => title.split(' ')[0] ?? title;

const isLastOfUnit = (stage: number): boolean => {
  const tag = unitTag(lookUnitForStage(stage).title);
  return !LOOK_UNITS.some((u) => u.stage > stage && unitTag(u.title) === tag);
};

const isBlockReview = (stage: number): boolean => {
  const unit = lookUnitForStage(stage);
  const after = LOOK_UNITS.find((u) => u.stage === stage + 1);
  return unit.kind === 'review' && (after === undefined || after.block !== unit.block);
};

describe('look-wb stage plan', () => {
  it('counts the book stages and starts one block per `block` change', () => {
    expect(LOOK_WB_STAGES).toBe(21);
    expect(ENGLISH_BOOKS['look-wb'].stages).toBe(LOOK_WB_STAGES);
    expect(LOOK_WB_UNITS).toHaveLength(LOOK_WB_STAGES);
    expect(LOOK_WB_BLOCK_STARTS).toEqual([1, 2, 5, 8, 11, 14, 17, 20]);
    expect(LOOK_WB_BLOCK_STARTS).toEqual(blockStartsOf(LOOK_WB_UNITS));
  });

  it('pins the prereq table: one LOOK stage per workbook stage, never going back', () => {
    expect(LOOK_WB_PREREQ).toEqual([
      10, 13, 16, 17, 20, 23, 24, 27, 30, 31, 34, 37, 38, 41, 44, 45, 48, 51, 52, 52, 52,
    ]);
    for (let i = 1; i < LOOK_WB_PREREQ.length; i++) {
      expect(LOOK_WB_PREREQ[i]).toBeGreaterThanOrEqual(LOOK_WB_PREREQ[i - 1] ?? 0);
    }
  });

  it('each LOOK prereq stage closes its unit or is the block review', () => {
    LOOK_WB_PREREQ.forEach((lookStage, index) => {
      expect(lookStage, `workbook stage ${index + 1}`).toBeLessThanOrEqual(LOOK_STAGES);
      expect(isLastOfUnit(lookStage) || isBlockReview(lookStage), `LOOK ${lookStage}`).toBe(true);
    });
  });

  it('a workbook unit stage opens on the last LOOK stage of the same unit', () => {
    for (const unit of LOOK_WB_UNITS) {
      const lookStage = LOOK_WB_PREREQ[unit.stage - 1] as number;
      const look = lookUnitForStage(lookStage);
      if (unit.kind === 'review') {
        expect(isBlockReview(lookStage), `${unit.title} → LOOK ${lookStage}`).toBe(true);
      } else {
        expect(unitTag(look.title), `${unit.title} → LOOK ${lookStage}`).toBe(unit.title);
        expect(isLastOfUnit(lookStage), `${unit.title} → LOOK ${lookStage}`).toBe(true);
      }
    }
  });

  it('opens a stage once its LOOK stage has 2 stars, never by the stage before', () => {
    expect(LOOK_WB_PREREQ_STARS).toBe(2);
    const prereq = lookWbLevel.stagePrereq;
    if (!prereq) throw new Error('look-wb must define stagePrereq');
    const look = (stars: Record<number, number>) => ({
      look: { stageStars: Array.from({ length: 52 }, (_, i) => stars[i + 1] ?? 0) },
    });
    expect(prereq(1, look({ 10: 2 }))).toBe(true);
    expect(prereq(1, look({ 10: 1 }))).toBe(false);
    expect(prereq(2, look({ 13: 2 }))).toBe(true);
    expect(prereq(3, look({ 16: 2 }))).toBe(true);
    expect(prereq(4, look({ 17: 2 }))).toBe(true);
    expect(prereq(4, look({ 17: 1 }))).toBe(false);
    expect(prereq(21, look({ 52: 2 }))).toBe(true);
    globalThis.__LOOK_WB_READY__ = true;
    try {
      expect(prereq(2, look({ 13: 2 }))).toBe(true);
      expect(prereq(2, look({ 13: 1 }))).toBe(false);
      expect(prereq(3, look({ 13: 3 }))).toBe(false);
      expect(prereq(1, {})).toBe(false);
      expect(prereq(3, { ...look({}), 'look-wb': { stageStars: [3, 3] } })).toBe(false);
      expect(prereq(21, look({ 52: 2 }))).toBe(true);
      expect(lookWbLevel.stageLockedHint?.(3)).toBe('Qua chặng 16 của LOOK để mở');
    } finally {
      globalThis.__LOOK_WB_READY__ = undefined;
    }
    expect(lookWbLevel.stageLockedHint?.(3)).toBe('Qua chặng 16 của LOOK để mở');
    expect(lookWbLevel.stageLockedHint?.(4)).toBe('Qua chặng 17 của LOOK để mở');
    expect(lookWbLevel.stageLockedHint?.(21)).toBe('Qua chặng 52 của LOOK để mở');
  });
});
