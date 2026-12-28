// What stages 18 and 19 share: a question whose picture is two numbers in
// bundles and loose sticks, the second group joining or faded as the part
// taken away, and at the higher tiers only the known part at the second hint,
// never the number to find.
import type { SkillTier } from '../../learning/skill-tiers';
import { type Grade1Item, NO_PROMPT } from '../grade1-item';
import type { BundlesScene } from '../pictures/grade1-scenes';
import { onesOf, tensOf } from './shared';

export const bundlesOf = (n: number): BundlesScene => ({
  kind: 'g1-bundles',
  tens: tensOf(n),
  ones: onesOf(n),
});

export const bothNumbers = (a: number, b: number, adding: boolean): BundlesScene => ({
  ...bundlesOf(a),
  second: { tens: tensOf(b), ones: onesOf(b), way: adding ? 'join' : 'gone' },
});

export interface Form {
  readonly storyKey: string;
  readonly params: Readonly<Record<string, number>>;
  readonly answer: number;
  readonly look: string;
  readonly lookParams?: Readonly<Record<string, number>>;
  readonly planKey: string;
  readonly planParams?: Readonly<Record<string, number>>;
  readonly picture: BundlesScene;
}

export function item(skillId: string, tier: SkillTier, form: Form, numbers: string): Grade1Item {
  return {
    skillId,
    tier,
    story: { key: form.storyKey, params: form.params },
    steps: [{ kind: 'number', prompt: NO_PROMPT, answer: form.answer }],
    work: [],
    ...(tier === 1 ? { scene: form.picture } : { hintScene: form.picture }),
    hints: [
      [
        { key: form.look, params: form.lookParams },
        { key: form.planKey, params: form.planParams },
      ],
    ],
    numbers,
  };
}
