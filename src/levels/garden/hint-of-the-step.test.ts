// A later step's hints must speak about the calculation in hand, not repeat the
// previous step's rule or copy the question back.
import { describe, expect, it } from 'vitest';
import { defineStrings } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import { gardenHintSpec, gardenHintText } from './garden-hints';
import { buildGardenItem, GARDEN_SKILLS } from './garden-round-plan';
import { gardenStrings } from './garden-strings';

const gs = gardenStrings(defineStrings);

describe('hint of the step in hand', () => {
  it('56 − 9 × 4, step "9 × 4": meaning, then a way to work it out', () => {
    let found = false;
    for (let seed = 1; seed <= 400 && !found; seed++) {
      const item = buildGardenItem('expr-order', mulberry32(seed), 2);
      const index = playableSteps(item).findIndex(
        (s) => s.prompt.key === 'askPart' && s.prompt.params?.text === '9 × 4',
      );
      if (index < 0) continue;
      found = true;
      const rung2 = gardenHintText(gs, 2, item, index);
      const rung3 = gardenHintText(gs, 3, item, index);
      expect(rung2).toContain('9');
      expect(rung2).not.toContain('Nhân, chia làm trước');
      expect(rung3).toContain('9 × 3');
      expect(rung3).not.toBe('Làm thử nhé: 9 × 4 = ?');
      expect(rung2.length).toBeLessThanOrEqual(79);
      expect(rung3.length).toBeLessThanOrEqual(79);
    }
    expect(found, 'a 9 × 4 part in 400 seeds').toBe(true);
  });

  it('no later step repeats the previous step rung 2 or 3, rung 3 never copies the question', () => {
    for (const id of GARDEN_SKILLS)
      for (const tier of [1, 2, 3] as const)
        for (let seed = 1; seed <= 40; seed++) {
          const item = buildGardenItem(id, mulberry32(seed), tier);
          const steps = playableSteps(item);
          steps.forEach((step, index) => {
            if (index === 0 || step.prompt.key === steps[index - 1]?.prompt.key) return; // same form again: same rule is pinned by garden-hints.test
            for (const rung of [2, 3] as const) {
              const here = gardenHintText(gs, rung, item, index);
              const before = gardenHintText(gs, rung, item, index - 1);
              expect(here, `${id} t${tier} s${seed} step${index} rung${rung}`).not.toBe(before);
            }
            const part = step.prompt.params?.text;
            if (step.prompt.key === 'askPart' && typeof part === 'string')
              expect(gardenHintText(gs, 3, item, index)).not.toContain(`${part} = ?`);
            void gardenHintSpec;
          });
        }
  });
});
