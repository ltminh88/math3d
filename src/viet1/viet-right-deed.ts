// Which deed is right (stage 16): three sentences stand on the buttons, one of them
// the right thing to do. When the table holds the wrong deed about the same thing,
// it stands beside the right one, so the child must read every syllable. At tier 3
// half the questions ask back — which is the wrong thing — with two right deeds and
// the same-about right deed beside the wrong one. The table is a parameter.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef } from '../reasoning/reasoning-types';
import type { DeedSentence } from './theme-sentence';
import { choiceStep } from './viet-forms';
import { makeVietItem, type VietItem } from './viet-item';
import { pick, shuffled } from './viet-pick';
import { printedSentence, sentenceOption, sentenceText } from './viet-sentence-pick';

const hint = (key: string): PromptRef => ({ key });

export function rightDeed(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly DeedSentence[],
): VietItem {
  const reversed = tier === 3 && rng() < 0.5;
  const wanted = table.filter((one) => one.good !== reversed);
  const others = table.filter((one) => one.good === reversed);
  const target = pick(rng, wanted);
  const sameAbout = others.filter((one) => one.about === target.about);
  const rest = shuffled(
    rng,
    others.filter((one) => one.about !== target.about),
  );
  const wrong = [...(sameAbout.length ? [pick(rng, sameAbout)] : []), ...rest].slice(0, 2);
  if (wrong.length < 2) throw new Error('viet right-deed: not enough deeds beside the target');
  const buttons = [target, ...wrong];
  return makeVietItem(
    stage,
    tier,
    'right-deed',
    sentenceText(target),
    {
      key: reversed ? 'wrongDeed' : 'rightDeed',
      params: { words: buttons.map(sentenceText).join(', ') },
    },
    choiceStep(
      rng,
      sentenceOption(target, true),
      wrong.map((one) => sentenceOption(one, false)),
      printedSentence(target),
    ),
    [hint('hintDeed'), hint('hintDeedThink')],
  );
}
