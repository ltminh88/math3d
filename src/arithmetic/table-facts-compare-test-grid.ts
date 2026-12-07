// Test helpers for table-facts-compare: the tables each tier draws from and the
// oracle for the grid-read form (T3), shared by the skill's test files.
import { expect } from 'vitest';
import type { DataTableScene } from '../data/data-scene-types';
import type { SkillTier } from '../learning/skill-tiers';
import type { PracticeItem } from '../practice/practice-scene';

export const TABLES: Record<SkillTier, readonly number[]> = {
  1: [2, 5],
  2: [2, 3, 4, 5],
  3: [2, 3, 4, 5, 6, 7, 8, 9],
};

const headerNum = (ref: string): number => {
  expect(ref.startsWith('n:'), ref).toBe(true);
  return Number(ref.slice(2));
};

export function checkGrid(item: PracticeItem, where: string): void {
  const scene = item.scene as DataTableScene;
  expect(scene.kind).toBe('data-table');
  expect(scene.rows).toHaveLength(4);
  const cols = scene.headers.map(headerNum);
  const rows = (scene.rowLabels ?? []).map(headerNum);
  expect(cols).toHaveLength(4);
  expect(rows).toHaveLength(4);
  for (const r of rows) expect(TABLES[3]).toContain(r);
  const hidden = scene.hiddenCell as { row: number; col: number };
  expect([1, 2], `${where} interior row`).toContain(hidden.row);
  expect([1, 2], `${where} interior col`).toContain(hidden.col);
  const answer = (rows[hidden.row] as number) * (cols[hidden.col] as number);
  scene.rows.forEach((row, r) => {
    row.forEach((cell, c) => {
      if (r === hidden.row && c === hidden.col) expect(cell).toBeNull();
      else {
        expect(cell, where).toBe((rows[r] as number) * (cols[c] as number));
        expect(cell, `${where} answer visible elsewhere`).not.toBe(answer);
      }
    });
  });
  const step = item.steps[0];
  if (step?.kind !== 'choice') throw new Error(`${where} grid is a choice`);
  expect(step.options.filter((o) => o.correct).map((o) => o.label.params?.n)).toEqual([answer]);
  const shown = scene.rows.flat();
  for (const o of step.options.filter((x) => !x.correct)) {
    const v = Number(o.label.params?.n);
    if (o.misconception === 'near-miss') expect(shown, `${where} off-slice`).not.toContain(v);
    else expect(['grid-wrong-row', 'grid-wrong-column']).toContain(o.misconception);
  }
}
