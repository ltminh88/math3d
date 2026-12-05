import { describe, expect, it } from 'vitest';
import { LOOK_WB_UNITS } from '../../english/content/look-wb/look-wb-units';
import { lookWbAnyStageReady, lookWbStageReady } from './look-wb-readiness';

const production = { mode: 'production', override: undefined };
const OPEN = [1, 2, 3];

describe('look-wb readiness', () => {
  it('exactly workbook stages 1–3 are ready content; every other stage is not', () => {
    expect(LOOK_WB_UNITS.filter((u) => u.ready).map((u) => u.stage)).toEqual(OPEN);
    expect(lookWbAnyStageReady(production)).toBe(true);
    for (let stage = 0; stage <= 22; stage++)
      expect(lookWbStageReady(stage, production), `stage ${stage}`).toBe(OPEN.includes(stage));
  });

  it('a production build ignores the test override', () => {
    const forced = { mode: 'production', override: true };
    expect(lookWbStageReady(1, forced)).toBe(true);
    expect(lookWbStageReady(4, forced)).toBe(false);
    expect(lookWbStageReady(21, forced)).toBe(false);
  });

  it('a test build may force every stage ready', () => {
    const forced = { mode: 'test', override: true };
    expect(lookWbAnyStageReady(forced)).toBe(true);
    expect(lookWbStageReady(21, forced)).toBe(true);
    expect(lookWbStageReady(22, forced)).toBe(false);
    expect(lookWbStageReady(4, { mode: 'test', override: 'yes' })).toBe(false);
    expect(lookWbStageReady(3, { mode: 'test', override: 'yes' })).toBe(true);
  });
});
