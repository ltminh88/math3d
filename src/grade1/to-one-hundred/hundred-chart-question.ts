// Stage 17, the hundred chart: one empty cell in a small piece of the big table. Across is
// one more, down is ten more; the piece grows with the tier, never past five columns.
import { type Rng, randInt } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { type Grade1Generator, type Grade1Item, NO_PROMPT } from '../grade1-item';

export const hundredChart: Grade1Generator = (rng: Rng, tier: SkillTier): Grade1Item => {
  const rows = tier === 1 ? 2 : tier === 2 ? 3 : 4;
  const columns = 5;
  const cells = rows * columns;
  // The piece stands inside 1..100 and keeps the chart's columns: start ends in 1..6.
  const startColumn = randInt(rng, 1, 6);
  const startRow = randInt(rng, 0, 9 - rows + 1);
  const start = startRow * 10 + startColumn;
  const blank = randInt(rng, 0, cells - 1);
  return {
    skillId: 'g1-hundred-chart',
    tier,
    story: { key: 'blankCell' },
    steps: [
      {
        kind: 'number',
        prompt: NO_PROMPT,
        answer: start + Math.floor(blank / columns) * 10 + (blank % columns),
      },
    ],
    work: [],
    scene: { kind: 'g1-hundred-chart', start, rows, columns, blank },
    hints: [[{ key: 'lookNeighbours' }, { key: 'planChartWalk' }]],
    numbers: `${start + Math.floor(blank / columns) * 10 + (blank % columns)}`,
  };
};
