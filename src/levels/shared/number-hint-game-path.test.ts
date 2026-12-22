// The game path only: this file imports the hint entry point and the question generator,
// never a hint sentence table. Importing a table here would register it and hide a missing
// registration in the game, where the child would see the raw key instead of a sentence.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { itemForSkill } from '../../practice/item-for-skill';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import { reasoningHint } from './reasoning-round-hints';

const SKILLS = [
  'num-read-write-1000',
  'num-place-value-1000',
  'num-neighbors-1000',
  'num-order-1000',
  'num-sequence-1000',
  'num-read-write-10000',
  'num-place-value-10000',
  'num-compare-10000',
  'num-order-10000',
  'num-read-write-100000',
  'num-expand-100000',
  'num-compare-100000',
  'num-order-100000',
  'round-tens',
  'round-hundreds',
  'round-thousands',
  'round-ten-thousands',
  'round-which-place',
  'roman-to-number',
  'number-to-roman',
  'roman-sequence',
  'pattern-add',
  'pattern-sub',
  'choose-all-correct',
];

const TIERS: readonly SkillTier[] = [1, 2, 3];

/** A leaked key: dotted (`table.key`) or a bare camelCase key name with no spaces. */
const LEAKED_KEY = /^\w+\.\w+$/;
const BARE_KEY = /^[a-z]+(?:[A-Z][a-z]*)+$/;

afterEach(() => setLanguage('vi'));

describe('number hints through the game path', () => {
  it('shows a sentence, never a key, in either language', () => {
    const leaked: string[] = [];
    let checked = 0;
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (const id of SKILLS)
        for (const tier of TIERS)
          for (let seed = 1; seed <= 50; seed++) {
            const item = itemForSkill(id, mulberry32(seed), tier);
            for (const index of playableSteps(item).keys())
              for (const rung of [2, 3]) {
                const text = reasoningHint(item, rung, index);
                checked++;
                if (LEAKED_KEY.test(text) || BARE_KEY.test(text))
                  leaked.push(`${lang} ${id} rung ${rung}: ${text}`);
              }
          }
    }
    expect(checked).toBeGreaterThan(0);
    expect(leaked.slice(0, 10), `${leaked.length} of ${checked} hints leaked a key`).toEqual([]);
  });
});
