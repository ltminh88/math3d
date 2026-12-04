import { describe, expect, it } from 'vitest';
import { LOOK_WB_UNITS } from '../../english/content/look-wb/look-wb-units';
import { lookWbAnyStageReady, lookWbStageReady } from './look-wb-readiness';

const production = { mode: 'production', override: undefined };

describe('look-wb readiness', () => {
  it('no workbook unit is ready content yet, the Starter placeholder included', () => {
    expect(LOOK_WB_UNITS.filter((u) => u.ready)).toEqual([]);
    expect(lookWbAnyStageReady(production)).toBe(false);
    for (let stage = 1; stage <= 21; stage++)
      expect(lookWbStageReady(stage, production)).toBe(false);
  });

  it('a production build ignores the test override', () => {
    const forced = { mode: 'production', override: true };
    expect(lookWbAnyStageReady(forced)).toBe(false);
    expect(lookWbStageReady(1, forced)).toBe(false);
  });

  it('a test build may force every stage ready', () => {
    const forced = { mode: 'test', override: true };
    expect(lookWbAnyStageReady(forced)).toBe(true);
    expect(lookWbStageReady(21, forced)).toBe(true);
    expect(lookWbStageReady(22, forced)).toBe(false);
    expect(lookWbAnyStageReady({ mode: 'test', override: 'yes' })).toBe(false);
  });
});
