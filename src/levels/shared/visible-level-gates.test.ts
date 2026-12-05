import { describe, expect, it } from 'vitest';
import { LEVEL_GATES } from '../../config/level-gate-config';
import { visibleLevelGates } from './visible-level-gates';

const ids = (env: { mode: string; override: unknown }) =>
  visibleLevelGates(env).map((g) => g.levelId);

describe('visibleLevelGates', () => {
  it('a production build shows the workbook gate once stages 1–3 are ready', () => {
    expect(ids({ mode: 'production', override: undefined })).toContain('look-wb');
    expect(ids({ mode: 'production', override: undefined })).toEqual(
      LEVEL_GATES.map((g) => g.levelId),
    );
  });

  it('a test build that forces the workbook ready shows every gate', () => {
    expect(ids({ mode: 'test', override: true })).toEqual(LEVEL_GATES.map((g) => g.levelId));
  });
});
