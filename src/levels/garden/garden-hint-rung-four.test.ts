import { afterEach, describe, expect, it } from 'vitest';
import { defineStrings, setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import { gardenHintText } from './garden-hints';
import { buildGardenItem, GARDEN_SKILLS } from './garden-round-plan';
import { gardenStrings } from './garden-strings';

const gs = gardenStrings(defineStrings);
afterEach(() => setLanguage('vi'));
const words = (text: string) =>
  new Set(
    text
      .toLowerCase()
      .split(/[^a-zà-ỹ0-9]+/i)
      .filter(Boolean),
  );

describe('garden rung 4', () => {
  it('never repeats rung 3, in vi and en, and fits 79 characters', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (const id of GARDEN_SKILLS)
        for (const tier of [1, 2, 3] as const)
          for (let seed = 1; seed <= 30; seed++) {
            const item = buildGardenItem(id, mulberry32(seed), tier);
            playableSteps(item).forEach((step, index) => {
              const third = gardenHintText(gs, 3, item, index);
              const fourth = gardenHintText(gs, 4, item, index);
              const where = `${lang} ${id} t${tier} s${seed} ${step.prompt.key}: ${third} | ${fourth}`;
              expect(fourth.length, where).toBeLessThanOrEqual(79);
              const a = words(third);
              const b = words(fourth);
              expect(a.size === b.size && [...a].every((w) => b.has(w)), where).toBe(false);
            });
          }
    }
  });

  it('the story steps move on to the next step at rung 4', () => {
    const seen = new Map<string, string>();
    for (const tier of [2, 3] as const)
      for (let seed = 0; seed < 200; seed++) {
        const item = buildGardenItem('expr-from-story', mulberry32(seed), tier);
        playableSteps(item).forEach((step, index) => {
          if (
            ['askPart', 'pickExpr', 'askLeftOver', 'askEach', 'askEachFriend'].includes(
              step.prompt.key,
            )
          )
            seen.set(step.prompt.key, gardenHintText(gs, 4, item, index));
        });
      }
    expect([...seen.keys()].sort()).toEqual([
      'askEach',
      'askEachFriend',
      'askLeftOver',
      'pickExpr',
    ]);
    for (const text of seen.values()) expect(text).not.toContain('= ?');
    const bag = buildGardenItem('expr-brackets', mulberry32(5), 1);
    const partIndex = playableSteps(bag).findIndex((s) => s.prompt.key === 'askPart');
    expect(partIndex).toBeGreaterThanOrEqual(0);
    expect(gardenHintText(gs, 4, bag, partIndex)).not.toContain('= ?');
  });
});
