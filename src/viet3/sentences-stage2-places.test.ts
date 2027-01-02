// Where the marked words stand in the sentences of stage 2: no place, and no
// pair of places, gives the kind away more often than not.
import { describe, expect, it } from 'vitest';
import { markedWords, ONE_OF_EACH, TWO_OF_A_KIND } from './sentences-stage2';
import { WORD_KINDS, type WordKind } from './words-stage2';

const placesOf = (marked: string, kind: WordKind): number[] =>
  markedWords(marked).flatMap((one, at) => (one.kind === kind ? [at] : []));

describe('the places of the words of stage 2', () => {
  it('let no kind stand in any one place in over half of the first list', () => {
    for (const kind of WORD_KINDS)
      for (let place = 0; place < 3; place++) {
        const count = ONE_OF_EACH.filter((marked) => placesOf(marked, kind)[0] === place).length;
        expect(count, `${kind} at place ${place + 1}`).toBeLessThanOrEqual(ONE_OF_EACH.length / 2);
      }
  });

  it('let no pair of places hold over half of the sentences asked about a kind', () => {
    for (const kind of WORD_KINDS) {
      const asked = TWO_OF_A_KIND.filter((marked) => placesOf(marked, kind).length === 2);
      const pairs = new Map<string, number>();
      for (const marked of asked) {
        const pair = placesOf(marked, kind).join(',');
        pairs.set(pair, (pairs.get(pair) ?? 0) + 1);
      }
      for (const [pair, count] of pairs)
        expect(count, `${kind} at places ${pair}`).toBeLessThanOrEqual(asked.length / 2);
    }
  });
});
