import { describe, expect, it } from 'vitest';
import { LOOK_EX_UNITS } from '../../english/content/look-ex/look-ex-units';
import { lookExAnyStageReady, lookExStageReady } from './look-ex-readiness';

const production = { mode: 'production', override: undefined };
const OPEN = Array.from({ length: 57 }, (_, i) => i + 1);

describe('look-ex readiness', () => {
  it('all 57 extra-book stages are ready content; no stage outside the table is', () => {
    expect(LOOK_EX_UNITS.filter((u) => u.ready).map((u) => u.stage)).toEqual(OPEN);
    expect(lookExAnyStageReady(production)).toBe(true);
    for (let stage = 0; stage <= 58; stage++)
      expect(lookExStageReady(stage, production), `stage ${stage}`).toBe(OPEN.includes(stage));
  });

  it('a production build ignores the test override', () => {
    const forced = { mode: 'production', override: true };
    for (let stage = 0; stage <= 58; stage++)
      expect(lookExStageReady(stage, forced), `stage ${stage}`).toBe(OPEN.includes(stage));
  });

  it('a test build may force every stage ready', () => {
    const forced = { mode: 'test', override: true };
    expect(lookExAnyStageReady(forced)).toBe(true);
    expect(lookExStageReady(57, forced)).toBe(true);
    expect(lookExStageReady(58, forced)).toBe(false);
    expect(lookExStageReady(0, forced)).toBe(false);
  });
});
