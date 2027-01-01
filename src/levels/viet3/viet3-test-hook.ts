// Test builds only: `window.__viet3` and `window.__levelSweep`, as the grade-1 subjects have them.
// A question about a text is drawn here by itself; in the game only a run draws them, four by four.
import { pick, type Rng } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { type ReadingItem, readingItem } from '../../viet3/reading-question';
import { READING_TEXTS } from '../../viet3/reading-texts';
import { VIET3_LEVEL } from '../../viet3/viet3-access';
import { VIET3_STAGES } from '../../viet3/viet3-stages';
import { installStageTestHook } from '../math1/math1-test-hook';
import type { NumberfortRoundController } from '../numberfort/numberfort-round-controller';

function draw(skillId: string, rng: Rng, tier: SkillTier): ReadingItem | undefined {
  const stage = VIET3_STAGES.find(({ skills }) => skills.includes(skillId))?.stage ?? 0;
  const texts = READING_TEXTS[stage];
  if (!texts) return undefined;
  const text = pick(rng, texts);
  return readingItem(rng, stage, tier, text, pick(rng, tier === 1 ? text.plain : text.deep));
}

export const installViet3TestHook = (controller: NumberfortRoundController): (() => void) =>
  installStageTestHook(controller, {
    windowKey: '__viet3',
    level: VIET3_LEVEL,
    skills: VIET3_STAGES.flatMap((row) => row.skills),
    draw,
  });
