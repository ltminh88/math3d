// A reverse delivery offers three parcels. After one wrong try the third hint used to rule out the
// other wrong one, which left the right parcel standing alone.
import { expect, it } from 'vitest';
import { mulberry32 } from '../../learning/seeded-rng';
import { cityHint } from './city-hints';
import { planCityRounds, REVERSE_BOX } from './city-round-flow';

it('the third hint never leaves only the right parcel', () => {
  let rounds = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const planned = planCityRounds({
      facts: ['mul:7x8', 'mul:6x9', 'mul:6x8', 'mul:7x9'],
      boxOf: () => REVERSE_BOX,
      errorsOf: () => [],
      rng: mulberry32(seed),
    });
    for (const round of planned.filter(({ kind }) => kind === 'reverse')) {
      rounds++;
      const wrong = round.parcels.filter((p) => !p.correct);
      const fresh = cityHint(3, round).params.label;
      expect(wrong.map((p) => p.label)).toContain(fresh);
      for (const first of wrong) {
        const ruledOut = new Set([first.label, cityHint(3, round, [first.value]).params.label]);
        const left = round.parcels.filter((p) => !ruledOut.has(p.label));
        expect(left.length, `${round.product}: ${[...ruledOut].join(', ')}`).toBeGreaterThan(1);
      }
    }
  }
  expect(rounds).toBeGreaterThan(20);
});
