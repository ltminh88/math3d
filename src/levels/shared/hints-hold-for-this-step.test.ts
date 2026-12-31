// The second and third hint must be true for the very step on the card: a column with two numbers has
// no third one to speak of, and what is left over does not always go into a box or a bag.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { SKILL_CATALOG } from '../../learning/skill-catalog';
import { itemForSkill } from '../../practice/item-for-skill';
import type { PracticeItem } from '../../practice/practice-scene';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import { tah } from './arithmetic-hint-strings';
import { reasoningHint } from './reasoning-round-hints';

afterEach(() => setLanguage('vi'));

const LANGS = ['vi', 'en'] as const;
const skills = SKILL_CATALOG.map((entry) => entry.id as string).filter(
  (id) => !/^(viet1-|en-)/.test(id),
);

/** Every step of many questions of every skill whose prompt passes the test. */
function steps(wanted: (key: string, item: PracticeItem) => boolean) {
  const found: { item: PracticeItem; at: number; text: string }[] = [];
  for (const id of skills)
    for (const tier of [1, 2, 3] as const)
      for (let seed = 1; seed <= 12; seed++) {
        const item = itemForSkill(id, mulberry32(seed), tier) as PracticeItem;
        playableSteps(item).forEach((step, at) => {
          if (wanted(step.prompt.key, item))
            found.push({ item, at, text: String(step.prompt.params?.text ?? '') });
        });
      }
  return found;
}

describe('hints hold for the step on the card', () => {
  it('a later column with two numbers: nothing was carried to it, it lent nothing', () => {
    const columns = steps((key) => key.startsWith('columnDigit'));
    const seen = { two: 0, three: 0 };
    for (const { item, at, text } of columns) {
      const numbers = text.split(/[+−]/).length;
      const isOnes = at === 0 || !playableSteps(item)[at - 1]?.prompt.key.startsWith('columnDigit');
      for (const lang of LANGS) {
        setLanguage(lang);
        const hint = reasoningHint(item, 2, at);
        if (numbers === 3) {
          expect(hint).toMatch(/ba số|three numbers/);
          seen.three++;
        } else if (!isOnes) {
          expect(hint, `${item.skillId} ${text}`).not.toMatch(/ba số|three numbers/);
          expect(hint).toBe(tah(text.includes('−') ? 'lookTwoDigitsSub' : 'lookTwoDigitsAdd'));
          seen.two++;
        }
      }
    }
    expect(seen.two).toBeGreaterThan(20);
    expect(seen.three).toBeGreaterThan(20);
  });

  it('rounding: the digits behind turn into 0, no 0 is written behind the number', () => {
    expect(hintOfRounding('vi')).toMatch(/đổi hết phía sau thành 0/);
    expect(hintOfRounding('en')).toMatch(/turn every digit after it into 0/);
  });

  it('left over things need a place: the hint names no box and no bag of its own', () => {
    for (const lang of LANGS) {
      setLanguage(lang);
      for (const key of ['lookWpBoxesNeeded', 'planWpBoxesNeeded'] as const)
        expect(tah(key)).not.toMatch(/hộp|túi|\bbox|\bbag/);
    }
  });
});

function hintOfRounding(lang: 'vi' | 'en'): string {
  setLanguage(lang);
  const found = steps((_, item) => item.story.key === 'roundAsk').at(0);
  if (!found) throw new Error('no question to round a number');
  return reasoningHint(found.item, 3, found.at);
}
