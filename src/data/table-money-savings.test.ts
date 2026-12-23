// Savings tables: the money context of the read/sums tables, in thousands of
// đồng. Oracles are recomputed from the scene cells, never from generator code.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { dataItemForSkill } from './data-item-for-skill';
import { renderDataPrompt } from './data-strings';
import { stepValue, tableOf } from './data-test-oracles';

const FRIENDS = ['l:friend_an', 'l:friend_binh', 'l:friend_chi', 'l:friend_dung'];

describe('savings money tables', () => {
  it('story names the unit and friend headers render as names', () => {
    expect(renderDataPrompt({ key: 'tableStorySavings' })).toContain('nghìn đồng');
    expect(renderDataPrompt({ key: 'askTableCell', params: { header: 'l:friend_an' } })).toBe(
      'Cột “An” có số nào?',
    );
  });

  for (const skillId of ['table-read', 'table-sums'] as const)
    it(`${skillId}: savings form appears at every tier with realistic amounts`, () => {
      for (const tier of [1, 2, 3] as SkillTier[]) {
        let savings = 0;
        for (let seed = 0; seed < 1000; seed++) {
          const item = dataItemForSkill(skillId, mulberry32(seed), tier);
          if (!item.story.key.startsWith('tableStorySavings')) continue;
          savings++;
          const table = tableOf(item);
          for (const h of table.headers) expect(FRIENDS).toContain(h);
          expect(new Set(table.headers).size).toBe(table.headers.length);
          const cells = table.rows.flat() as number[];
          // A grade-3 child saves a few thousand to a few tens of thousands
          // of đồng a week; cells are already in thousands of đồng.
          for (const cell of cells) {
            expect(cell).toBeGreaterThanOrEqual(2);
            expect(cell).toBeLessThanOrEqual(50);
          }
          const prompt = item.steps[0]?.prompt;
          const rows = table.rows as readonly (readonly number[])[];
          let expected: number;
          if (prompt?.key === 'askRowSum') {
            const r = (table.rowLabels ?? []).indexOf(String(prompt.params?.row));
            expected = (rows[r] as readonly number[]).reduce((a, b) => a + b, 0);
          } else if (prompt?.key === 'askColSum') {
            const c = table.headers.indexOf(String(prompt.params?.header));
            expected = (rows[0]?.[c] as number) + (rows[1]?.[c] as number);
          } else if (prompt?.key === 'askTableSum') {
            expected = cells.reduce((a, b) => a + b, 0);
          } else {
            const c = table.headers.indexOf(String(prompt?.params?.header));
            const r =
              prompt?.key === 'askTableCellRow'
                ? (table.rowLabels ?? []).indexOf(String(prompt.params?.row))
                : 0;
            expected = rows[r]?.[c] as number;
          }
          expect(stepValue(item.steps[0])).toBe(expected);
          expect(item.work).toEqual([expected]);
          // The total stays inside the tier's own adding range.
          expect(expected).toBeLessThanOrEqual(tier === 1 ? 60 : tier === 2 ? 100 : 300);
        }
        // Roughly half the items: never a rare or a dominating form.
        expect(savings).toBeGreaterThan(300);
        expect(savings).toBeLessThan(700);
      }
    });
});
