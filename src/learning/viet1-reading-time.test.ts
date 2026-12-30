// Reading time on real questions of each kind: build cards count three
// syllables, splitting four, true-or-false the word shown, sentence cards
// the syllables written on them.
import { describe, expect, it } from 'vitest';
import { vietItemForStage } from '../viet1/viet-generators';
import { mulberry32 } from './seeded-rng';
import type { SkillTier } from './skill-tiers';
import { MS_FOR_EACH_SYLLABLE, vietReadingMs } from './viet1-reading-time';

function real(kind: string) {
  for (let stage = 1; stage <= 4; stage++)
    for (const tier of [1, 2, 3] as SkillTier[])
      for (let seed = 1; seed <= 400; seed++) {
        const item = vietItemForStage(stage, mulberry32(seed * 17 + stage), tier, {
          voice: true,
        });
        if (item.kind === kind) return item;
      }
  throw new Error(`no real ${kind} question`);
}

describe('Vietnamese reading time', () => {
  it('build is three syllables, split is four', () => {
    expect(vietReadingMs(real('build'))).toBe(3 * MS_FOR_EACH_SYLLABLE);
    expect(vietReadingMs(real('split'))).toBe(4 * MS_FOR_EACH_SYLLABLE);
  });

  it('true-or-false counts the word shown, sentence cards their syllables', () => {
    const verdict = real('true-false');
    const step = verdict.steps.find((s) => s.kind === 'verdict');
    const shown = step?.kind === 'verdict' ? String(step.statement.params?.word ?? '') : '';
    expect(vietReadingMs(verdict)).toBe(shown.trim().split(/\s+/).length * MS_FOR_EACH_SYLLABLE);
    const order = real('order');
    const orderStep = order.steps.find((s) => s.kind === 'order');
    const syllables =
      orderStep?.kind === 'order'
        ? orderStep.tiles.reduce(
            (sum, tile) =>
              sum +
              String(tile.params?.word ?? tile.key)
                .trim()
                .split(/\s+/).length,
            0,
          )
        : 0;
    expect(vietReadingMs(order)).toBe(syllables * MS_FOR_EACH_SYLLABLE);
  });
});
