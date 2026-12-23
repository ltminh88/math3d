import { afterEach, describe, expect, it } from 'vitest';
import { defineStrings, setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { cityHint } from './city-hints';
import { planCityRounds, REVERSE_BOX } from './city-round-flow';
import { cityStrings } from './city-strings';

const ts = cityStrings(defineStrings);
afterEach(() => setLanguage('vi'));

describe('reverse delivery rung 3', () => {
  it('rules out a parcel only before the child has tried one', () => {
    const [round] = planCityRounds({
      facts: ['mul:7x8'],
      boxOf: () => REVERSE_BOX,
      errorsOf: () => [],
      rng: mulberry32(4),
    });
    if (!round) throw new Error('no round');
    const wrong = round.parcels.filter((p) => !p.correct);
    expect(cityHint(3, round, []).key).toBe('hintReverseRuleOut');
    const tried = wrong[0]?.value as number;
    const hint = cityHint(3, round, [tried]);
    expect(hint.key).not.toBe('hintReverseRuleOut');
    expect(Object.values(hint.params).map(String)).not.toContain(wrong[1]?.label);
    expect(hint.key).not.toBe(cityHint(4, round, [tried]).key);
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      const text = ts(hint.key as never, hint.params);
      expect(text.length, text).toBeLessThanOrEqual(79);
      expect(text).not.toContain(wrong[1]?.label as string);
    }
  });
});
