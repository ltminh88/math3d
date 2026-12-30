// "How many cars are full?" comes before "how many cars are needed?". The hints for both used to be
// the ones for the second question ("even one child left over needs one more car"), so a child who
// followed them counted one car too many in the first.
import { afterEach, describe, expect, it } from 'vitest';
import { defineStrings, setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { buildCaveChambers } from '../cave/cave-chamber-formats';
import { caveHintText } from '../cave/cave-hints';
import { caveStrings } from '../cave/cave-strings';
import { reasoningHint } from './reasoning-round-hints';

const cs = caveStrings(defineStrings);
const FULL = 0;
const NEEDED = 1;
const ONE_MORE = { vi: /thêm một xe|để bạn nào ở lại/, en: /one more car|left behind/ };

afterEach(() => setLanguage('vi'));

describe('hints for the full cars', () => {
  it.each(['vi', 'en'] as const)('count only the full ones, then the cars needed (%s)', (lang) => {
    setLanguage(lang);
    for (let seed = 1; seed <= 40; seed++) {
      const [chamber] = buildCaveChambers(['div-rem-ceil'], {}, mulberry32(seed));
      if (chamber?.steps[FULL]?.prompt.key !== 'askFull') throw new Error('full cars first');
      const { total, per } = chamber.item.story.params ?? {};
      for (const rung of [2, 3]) {
        expect(reasoningHint(chamber.item, rung, FULL)).not.toMatch(ONE_MORE[lang]);
        expect(caveHintText(cs, rung, chamber, FULL)).not.toMatch(ONE_MORE[lang]);
      }
      expect(reasoningHint(chamber.item, 3, FULL)).toContain(
        `${total} ${lang === 'en' ? '÷' : ':'} ${per} = ?`,
      );
      expect(reasoningHint(chamber.item, 3, NEEDED)).toMatch(ONE_MORE[lang]);
      expect(caveHintText(cs, 2, chamber, NEEDED)).toMatch(ONE_MORE[lang]);
    }
  });
});
