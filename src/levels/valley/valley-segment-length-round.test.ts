// "How long is MB?" states where M is, and M need not be the middle of AB. The board therefore
// shows M from the start instead of asking for the middle stone, and the hint gives the rule for
// two parts of a segment, not the midpoint rule (AM as long as MB).
import { describe, expect, it } from 'vitest';
import type { GeoItem } from '../../geometry/geo-scene-types';
import { valleyItemForSkill } from '../../geometry/geometry-item-for-skill';
import { defineStrings } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { layoutFigure } from './valley-figure-layout';
import { valleyHint } from './valley-hints';
import { roundPrompt } from './valley-round-texts';
import { valleyStrings, valleyText } from './valley-strings';

const vs = valleyStrings(defineStrings);
const SEEDS = 60;

const items = (skillId: string, tier: SkillTier): GeoItem[] =>
  Array.from({ length: SEEDS }, (_, i) => valleyItemForSkill(skillId, mulberry32(i + 1), tier));

const isMiddle = (item: GeoItem): boolean => {
  if (item.scene.kind !== 'segment') throw new Error(`not a segment: ${item.scene.kind}`);
  const m = item.scene.points.find((p) => p.label === 'M');
  return m?.at === item.scene.length / 2;
};

describe('valley segment-length round', () => {
  it.each([1, 2, 3] as const)(
    'tier %i shows M where the story puts it, no stone to tap',
    (tier) => {
      for (const item of items('geo-midpoint-length', tier)) {
        const layout = layoutFigure(item);
        expect(layout.action).toBeNull();
        expect(layout.targets).toEqual([]);
        expect(layout.chips.find((c) => c.text === 'M')?.afterAction).toBe(false);
        expect(roundPrompt(vs, { kind: 'midpoint', item, layout })).toBe(vs('answerNow'));
      }
    },
  );

  it.each([1, 2] as const)(
    'tier %i of "find the midpoint" still hides M behind the tap',
    (tier) => {
      for (const item of items('geo-midpoint', tier)) {
        const layout = layoutFigure(item);
        expect(layout.action).toBe('midpoint');
        expect(layout.chips.find((c) => c.text === 'M')?.afterAction).toBe(true);
      }
    },
  );

  it('never hints the midpoint rule when M is not the middle', () => {
    let uneven = 0;
    for (const tier of [1, 2] as const)
      for (const item of items('geo-midpoint-length', tier)) {
        if (!isMiddle(item)) uneven++;
        for (const rung of [1, 2, 3] as const) {
          const text = valleyText(vs, valleyHint(item, rung).key);
          expect(text).not.toMatch(/trung điểm|AM dài bằng MB|chính giữa/);
        }
        expect(valleyHint(item, 2).key).toBe('defBetween');
      }
    expect(uneven).toBeGreaterThan(SEEDS);
  });

  it('keeps the midpoint rule where M is the midpoint', () => {
    for (const item of items('geo-midpoint-length', 3)) {
      expect(isMiddle(item)).toBe(true);
      expect(valleyHint(item, 2).key).toBe('defMidpoint');
    }
  });
});
