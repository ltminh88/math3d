// Test-only: the answer unit expected per story key, and an independent area count.
import { expect } from 'vitest';
import type { Unit } from '../geometry/geo-scene-types';

export const UNIT: Record<string, Unit | null> = {
  rulerCm: 'cm',
  rulerMm: 'mm',
  rulerShift: 'mm',
  // Math plan Phase 5: choose the length off the ruler (mm).
  rulerChooseDrawing: 'mm',
  cmToMm: 'mm',
  mmToCm: 'cm',
  compareCmMm: null,
  diffCmMm: 'mm',
  // Question-variety M4 (T28): the measuring-child keys keep the legacy unit.
  rulerOwnCm: 'cm',
  rulerOwnMm: 'mm',
  rulerOwnShift: 'mm',
  rulerOwnChoose: 'mm',
  compareCmMmKids: null,
  diffCmMmKids: 'mm',
  balanceRead: 'g',
  heavier: 'g',
  balanceShare: 'g',
  gramTotal: 'g',
  gramTotalLeft: 'g',
  // Math plan Phase 4 (M7): convert answers reach 1 000, compare signs have no unit.
  convertKgToG: 'g',
  convertGToKg: 'kg',
  convertLToMl: 'ml',
  convertMlToL: 'l',
  convertKgSplit: 'g',
  convertLSplit: 'ml',
  gramCompareMixed: null,
  gramCompareMixedFlip: null,
  mlCompareMixed: null,
  mlCompareMixedFlip: null,
  gramUnitExpr: 'g',
  mlUnitExpr: 'ml',
  gramPickWeights: 'g',
  mlPickJugs: 'ml',
  estimateKg: 'kg',
  estimateG: 'g',
  estimateL: 'l',
  estimateMl: 'ml',
  estimateTemp: 'degC',
  jugRead: 'ml',
  jugMarks: 'ml',
  jugPour: 'ml',
  mlAdd: 'ml',
  mlDiff: 'ml',
  mlFill: 'ml',
  tempRead: 'degC',
  tempHottest: null,
  tempColdest: null,
  tempDrop: 'degC',
  tempCompare: 'degC',
  tempHotDiff: 'degC',
  tempDropCompare: 'degC',
  // Question-variety M3 (T28): the same-place keys keep the legacy unit.
  tempSameDay: 'degC',
  tempSameDays: 'degC',
  tempDropSamePlace: 'degC',
  perimSum: 'cm',
  perimMissing: 'cm',
  rectPerim: 'cm',
  rectPerimBack: 'cm',
  // Math plan Phase 5: sides in dm + cm, perimeter in cm.
  rectPerimMixed: 'cm',
  // Question-variety M3 (T28): the card and frame keys keep the legacy unit.
  perimCard: 'cm',
  perimCardMissing: 'cm',
  rectFrame: 'cm',
  rectFrameBack: 'cm',
  rectFrameMixed: 'cm',
  squarePerim: 'cm',
  wireSquare: 'cm',
  areaCount: 'cm2',
  areaUnit: 'cm2',
  areaDiff: 'cm2',
  // Math plan Phase 11: read / write cm², add and multiply with cm².
  cm2Write: 'cm2',
  cm2Read: 'cm2',
  cm2Sum: 'cm2',
  cm2Times: 'cm2',
  areaBigger: 'cm2',
  areaBiggerDiff: 'cm2',
  areaEqual: 'cm2',
  rectArea: 'cm2',
  rectCut: 'cm2',
  // Question-variety M3 (T28): the paper keys keep the legacy unit.
  areaPaperBigger: 'cm2',
  areaPaperBiggerDiff: 'cm2',
  areaPaperEqual: 'cm2',
  rectAreaPaper: 'cm2',
  rectPaperCut: 'cm2',
  squareArea: 'cm2',
  squareAreaTile: 'cm2',
  squareAreaCard: 'cm2',
  // Math plan Phase 5: perimeter given, side then area.
  squareFromPerim: 'cm2',
  squareFromRect: 'cm',
  squareFromRectTile: 'cm',
  squareFromRectPaper: 'cm',
  fence: 'm',
  fenceGate: 'm',
  fenceWall: 'm',
  // Question-variety M3 (T28): the flower-bed keys keep the legacy unit.
  fenceBed: 'm',
  fenceBedGate: 'm',
  fenceBedWall: 'm',
};

/** Unique, edge-connected cells; returns the area in cm². */
export function area(cells: readonly (readonly [number, number])[]): number {
  const keys = new Set(cells.map(([x, y]) => `${x},${y}`));
  expect(keys.size).toBe(cells.length);
  const seen = new Set([`${cells[0]?.[0]},${cells[0]?.[1]}`]);
  const queue = [cells[0] as readonly [number, number]];
  while (queue.length) {
    const [x, y] = queue.pop() as readonly [number, number];
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const) {
      const k = `${x + dx},${y + dy}`;
      if (keys.has(k) && !seen.has(k)) {
        seen.add(k);
        queue.push([x + dx, y + dy]);
      }
    }
  }
  expect(seen.size).toBe(keys.size);
  return keys.size;
}
