// The extra book's stage plan, pinned against the LOOK unit table: each stage opens once the
// LOOK stage that closes its unit (Starter, the unit, or the pair a review covers) has 2 stars,
// so a LOOK content change that moves a unit's last stage fails here, not in the child's map.
import { describe, expect, it } from 'vitest';
import { LOOK_UNITS, lookUnitForStage } from '../../english/content/look/look-units';
import { LOOK_EX_UNITS } from '../../english/content/look-ex/look-ex-units';
import { ENGLISH_BOOKS } from '../../english/english-books';
import type { EnglishUnit } from '../../english/english-types';
import { LOOK_STAGES } from '../look/look-stage-plan';
import lookExLevel from '.';
import {
  LOOK_EX_BLOCK_STARTS,
  LOOK_EX_PREREQ,
  LOOK_EX_PREREQ_STARS,
  LOOK_EX_STAGES,
} from './look-ex-stage-plan';

function blockStartsOf(units: readonly EnglishUnit[]): number[] {
  return units.filter((u, i) => i === 0 || u.block !== units[i - 1]?.block).map((u) => u.stage);
}

/** 'U1 Luyện từ' → 'U1', 'Starter Câu hỏi' → 'Starter'. */
const unitTag = (title: string): string => title.split(' ')[0] ?? title;

const isLastOfUnit = (stage: number): boolean => {
  const tag = unitTag(lookUnitForStage(stage).title);
  return !LOOK_UNITS.some((u) => u.stage > stage && unitTag(u.title) === tag);
};

describe('look-ex stage plan', () => {
  it('counts the book stages and starts one block per `block` change', () => {
    expect(LOOK_EX_STAGES).toBe(57);
    expect(ENGLISH_BOOKS['look-ex'].stages).toBe(57);
    expect(ENGLISH_BOOKS['look-ex'].levelId).toBe('look-ex');
    expect(LOOK_EX_UNITS).toHaveLength(57);
    expect(LOOK_EX_BLOCK_STARTS).toEqual([1, 3, 12, 21, 30, 39, 48]);
    expect(LOOK_EX_BLOCK_STARTS).toEqual(blockStartsOf(LOOK_EX_UNITS));
  });

  it('pins the prereq table: one LOOK stage per extra stage, never going back', () => {
    expect(LOOK_EX_PREREQ).toEqual([
      10, 10, 13, 13, 13, 13, 16, 16, 16, 16, 16, 20, 20, 20, 20, 23, 23, 23, 23, 23, 27, 27, 27,
      27, 30, 30, 30, 30, 30, 34, 34, 34, 34, 37, 37, 37, 37, 37, 41, 41, 41, 41, 44, 44, 44, 44,
      44, 48, 48, 48, 48, 51, 51, 51, 51, 51, 51,
    ]);
    for (let i = 1; i < LOOK_EX_PREREQ.length; i++) {
      expect(LOOK_EX_PREREQ[i]).toBeGreaterThanOrEqual(LOOK_EX_PREREQ[i - 1] ?? 0);
    }
  });

  it('each LOOK prereq stage closes its unit', () => {
    LOOK_EX_PREREQ.forEach((lookStage, index) => {
      expect(lookStage, `extra stage ${index + 1}`).toBeLessThanOrEqual(LOOK_STAGES);
      expect(isLastOfUnit(lookStage), `LOOK ${lookStage}`).toBe(true);
    });
  });

  it('opens a stage once its LOOK stage has 2 stars, never by the stage before', () => {
    expect(LOOK_EX_PREREQ_STARS).toBe(2);
    const prereq = lookExLevel.stagePrereq;
    if (!prereq) throw new Error('look-ex must define stagePrereq');
    const look = (stars: Record<number, number>) => ({
      look: { stageStars: Array.from({ length: 52 }, (_, i) => stars[i + 1] ?? 0) },
    });
    expect(prereq(1, look({ 10: 2 }))).toBe(true);
    expect(prereq(1, look({ 10: 1 }))).toBe(false);
    expect(prereq(3, look({ 13: 2 }))).toBe(true);
    expect(prereq(7, look({ 13: 3 }))).toBe(false);
    expect(prereq(11, look({ 16: 2 }))).toBe(true);
    expect(prereq(20, look({ 23: 2 }))).toBe(true);
    expect(prereq(57, look({ 51: 2 }))).toBe(true);
    expect(prereq(57, look({ 51: 1 }))).toBe(false);
    expect(prereq(1, {})).toBe(false);
    expect(prereq(3, { ...look({}), 'look-ex': { stageStars: [3, 3] } })).toBe(false);
    expect(lookExLevel.stageLockedHint?.(7)).toBe('Qua chặng 16 của LOOK để mở');
    expect(lookExLevel.stageLockedHint?.(57)).toBe('Qua chặng 51 của LOOK để mở');
  });
});
