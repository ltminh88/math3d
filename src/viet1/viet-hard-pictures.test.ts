// A pictured word a child only recognises once the word is given never stands where the
// picture alone must be named, in any written stage.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import { HARD_TO_NAME_9_12 } from './hard-to-name-9-12';
import { vietItemForStage } from './viet-generators';
import { HARD_PICTURE_WORDS } from './viet-hard-pictures';
import { VIET1_WRITTEN_STAGES } from './viet1-readiness';

const NAME_THE_PICTURE = new Set([
  'picture-word',
  'picture-word-tone',
  'build',
  'fill-initial',
  'fill-rhyme',
]);

describe('hard-to-name pictures', () => {
  it('never ask the child to name one cold', () => {
    for (const stage of VIET1_WRITTEN_STAGES)
      for (const tier of [1, 2, 3] as const)
        for (let seed = 0; seed < 400; seed++) {
          const item = vietItemForStage(stage, mulberry32(seed * 31 + stage * 7 + tier), tier, {
            voice: true,
          });
          if (!NAME_THE_PICTURE.has(item.kind)) continue;
          if (item.scene?.kind !== 'g1-word-picture' || item.scene.pictures.length === 0) continue;
          expect(
            HARD_PICTURE_WORDS.has(item.word) || HARD_TO_NAME_9_12.has(item.word),
            `stage ${stage} tier ${tier} seed ${seed}: ${item.kind} asks "${item.word}"`,
          ).toBe(false);
        }
  }, 120_000);
});
