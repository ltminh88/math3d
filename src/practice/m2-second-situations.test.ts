// M2 (R311): the second situation for each of the 11 M2 forms must appear.
// RED test — the new story keys do not exist yet. Each test draws items with a
// shared seed cursor and asserts the new key shows up at every tier it must.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { itemForSkill } from './item-for-skill';

type Item = ReturnType<typeof itemForSkill>;

function storyKeysSeen(skillId: string, tier: SkillTier, draws = 300): Set<string> {
  const seen = new Set<string>();
  let seed = 0;
  for (let d = 0; d < draws; d++) {
    const item = itemForSkill(skillId, mulberry32(seed++), tier) as Item & {
      story: { key: string };
    };
    seen.add(item.story.key);
  }
  return seen;
}

function itemsWithKey(
  skillId: string,
  tier: SkillTier,
  key: string,
  draws = 300,
): (Item & { story: { key: string; params: Record<string, unknown> } })[] {
  const found: (Item & { story: { key: string; params: Record<string, unknown> } })[] = [];
  let seed = 0;
  for (let d = 0; d < draws && found.length < 5; d++) {
    const item = itemForSkill(skillId, mulberry32(seed++), tier) as Item & {
      story: { key: string; params: Record<string, unknown> };
    };
    if (item.story.key === key) found.push(item);
  }
  return found;
}

function finalNumber(item: Item): number {
  const steps = (item as unknown as { steps: readonly { kind: string; answer?: number }[] }).steps;
  const last = steps[steps.length - 1];
  if (last?.kind !== 'number') throw new Error('expected a final number step');
  return last.answer as number;
}

describe('m2 second situations', () => {
  it('mul-2d-1d-wp: wpMulRows (xếp thành hàng) appears at every tier', () => {
    for (const tier of [1, 2, 3] as SkillTier[]) {
      const seen = storyKeysSeen('mul-2d-1d-wp', tier);
      expect(seen.has('wpMulRows')).toBe(true);
      for (const item of itemsWithKey('mul-2d-1d-wp', tier, 'wpMulRows')) {
        const p = item.story.params;
        expect(finalNumber(item)).toBe((p.per as number) * (p.n as number));
      }
    }
  });

  it('div-2d-1d-wp: wpDivPlates at T1, wpDivGroups at T2/T3', () => {
    const t1 = storyKeysSeen('div-2d-1d-wp', 1);
    expect(t1.has('wpDivPlates')).toBe(true);
    for (const item of itemsWithKey('div-2d-1d-wp', 1, 'wpDivPlates')) {
      const p = item.story.params;
      expect(finalNumber(item)).toBe((p.a as number) / (p.b as number));
    }
    for (const tier of [2, 3] as SkillTier[]) {
      const seen = storyKeysSeen('div-2d-1d-wp', tier);
      expect(seen.has('wpDivGroups')).toBe(true);
      for (const item of itemsWithKey('div-2d-1d-wp', tier, 'wpDivGroups')) {
        const p = item.story.params;
        const q = Math.floor((p.a as number) / (p.b as number));
        expect(finalNumber(item)).toBe(q + 1);
      }
    }
  });

  it('money-change-back: changeStoryCanteen appears at every tier', () => {
    for (const tier of [1, 2, 3] as SkillTier[])
      expect(storyKeysSeen('money-change-back', tier).has('changeStoryCanteen')).toBe(true);
  });

  it('money-pick-notes: pickStoryBuy appears at every tier', () => {
    for (const tier of [1, 2, 3] as SkillTier[])
      expect(storyKeysSeen('money-pick-notes', tier).has('pickStoryBuy')).toBe(true);
  });

  it('money-wp: wpSaveStory (T1), wpGiftStory (T2), wpClassStory (T3)', () => {
    expect(storyKeysSeen('money-wp', 1).has('wpSaveStory')).toBe(true);
    expect(storyKeysSeen('money-wp', 2).has('wpGiftStory')).toBe(true);
    expect(storyKeysSeen('money-wp', 3).has('wpClassStory')).toBe(true);
  });

  it('tally-count: tallyStoryVehicles appears at every tier', () => {
    for (const tier of [1, 2, 3] as SkillTier[])
      expect(storyKeysSeen('tally-count', tier).has('tallyStoryVehicles')).toBe(true);
  });

  it('table-fill-missing: tableStoryClasses appears at every tier', () => {
    for (const tier of [1, 2, 3] as SkillTier[])
      expect(storyKeysSeen('table-fill-missing', tier).has('tableStoryClasses')).toBe(true);
  });

  it('chance-bag: pencilStory appears at every tier', () => {
    for (const tier of [1, 2, 3] as SkillTier[])
      expect(storyKeysSeen('chance-bag', tier).has('pencilStory')).toBe(true);
  });

  it('unknown-add-sub-wp: unknownWpSubBags appears at T3', () => {
    expect(storyKeysSeen('unknown-add-sub-wp', 3).has('unknownWpSubBags')).toBe(true);
    for (const item of itemsWithKey('unknown-add-sub-wp', 3, 'unknownWpSubBags')) {
      const p = item.story.params;
      expect(finalNumber(item)).toBe((p.b as number) * (p.c as number) + (p.a as number));
    }
  });

  it('unknown-mul-div-wp: unknownWpMulTeacher appears at T3', () => {
    expect(storyKeysSeen('unknown-mul-div-wp', 3).has('unknownWpMulTeacher')).toBe(true);
    for (const item of itemsWithKey('unknown-mul-div-wp', 3, 'unknownWpMulTeacher')) {
      const p = item.story.params;
      expect(finalNumber(item)).toBe(((p.a as number) + (p.b as number)) / (p.n as number));
    }
  });

  it('table-max-min: tableStoryBooks appears at T3', () => {
    expect(storyKeysSeen('table-max-min', 3).has('tableStoryBooks')).toBe(true);
  });

  it('mul-2d-1d-wp: the old pair range is kept (R328 B6)', () => {
    // The ≤ 40 cap shrank T1 from 40 pairs (×2–×9) to 8 and T2 from 36 to 5;
    // the restored range must show the full variety again.
    for (const [tier, min] of [
      [1, 30],
      [2, 25],
    ] as [SkillTier, number][]) {
      const pairs = new Set<string>();
      let seed = 0;
      for (let d = 0; d < 2000; d++) {
        const item = itemForSkill('mul-2d-1d-wp', mulberry32(seed++), tier) as Item & {
          story: { params: Record<string, unknown> };
        };
        pairs.add(`${item.story.params.per}x${item.story.params.n}`);
      }
      expect(pairs.size, `tier ${tier}`).toBeGreaterThanOrEqual(min);
    }
  });
});
