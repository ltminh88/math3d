// How the pack form wins its round, and what plays when it cannot: the slot names its unit,
// so an earlier unit's item — which the stage gate would happily allow — never fills a later
// lesson, and a lesson whose item is missing or gated out plays the sentence builder instead.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../learning/seeded-rng';
import { lookWbUnitForStage } from '../content/look-wb/look-wb-units';
import type { ValueCheckItem } from '../english-types';
import { englishItemFingerprint } from './english-item-fingerprint';
import { freshPlannedItem, playablePackItem } from './fresh-english-item';
import type { PlannedRound } from './item-planner';
import { pickPackItem } from './pack-item-pick';
import { createScriptedPlanner } from './scripted-planner';

// Placeholder text only: the real sentence, gloss and clip live in the pack.
const packItem = (unit: number): ValueCheckItem => ({
  kind: 'value-check',
  skillId: 'en-lwb-value-check',
  source: 'pack',
  key: `look-wb.value.${unit}`,
  unit,
  sentence: 'Zib wug tib placeholder.',
  gloss: 'Nghĩa giữ chỗ cho bài kiểm tra',
  clipId: `look-wb-value-u${unit}`,
  clip: 'data:audio/mpeg;base64,AAAA',
});

/** The last planned round of a workbook stage, through the real scripted planner. */
function lastRound(stage: number): PlannedRound {
  const unit = lookWbUnitForStage(stage);
  const planner = createScriptedPlanner(unit.script ?? []);
  let planned: PlannedRound | null = null;
  for (let round = 0; round < (unit.script?.length ?? 0); round++) {
    planned = planner.next(planned);
  }
  return planned as PlannedRound;
}

describe('value-check pack slot filling', () => {
  it("the U2 lesson's last round asks for the U2 item and the pack item wins it", () => {
    const planned = lastRound(3);
    expect(planned).toMatchObject({
      skillId: 'en-lwb-value-check',
      kind: 'value-check',
      valueCheckUnit: 2,
      ownFallback: { skillId: 'en-lwb-sentence-builder', kind: 'sentence-builder' },
    });
    const items = [packItem(1), packItem(2)];
    const gate = { stage: 3, itemStages: [2, 3] };
    expect(pickPackItem(items, new Set(), planned, [], gate)).toBe(1);
    // Even when this child has seen the U2 item and never the U1 one: the unseen-first
    // rotation must not pull an earlier unit into this lesson.
    const seen = [englishItemFingerprint(items[1] as ValueCheckItem)];
    expect(pickPackItem(items, new Set(), planned, seen, gate)).toBe(1);
  });

  it('an earlier unit never fills a later lesson, and a gated-out item fills nothing', () => {
    const planned = lastRound(3);
    expect(pickPackItem([packItem(1)], new Set(), planned, [], { stage: 3, itemStages: [2] })).toBe(
      -1,
    );
    // The right item under a later stage key stays behind the stage gate.
    expect(pickPackItem([packItem(2)], new Set(), planned, [], { stage: 3, itemStages: [9] })).toBe(
      -1,
    );
    expect(
      pickPackItem([packItem(2)], new Set(), planned, [], { stage: 3, itemStages: [undefined] }),
    ).toBe(-1);
  });

  it('a value-check item fills no other round of the lesson', () => {
    const unit = lookWbUnitForStage(3);
    const planner = createScriptedPlanner(unit.script ?? []);
    let planned: PlannedRound | null = null;
    for (let round = 0; round < 7; round++) {
      planned = planner.next(planned);
      expect(
        pickPackItem([packItem(2)], new Set(), planned, [], { stage: 3, itemStages: [3] }),
        `round ${round + 1}`,
      ).toBe(-1);
    }
  });

  it('without a pack item the round generates the sentence builder, so 8 rounds still play', () => {
    for (const stage of [2, 3, 5, 8, 9, 11, 14, 15, 17]) {
      const { item } = freshPlannedItem(
        lastRound(stage),
        1,
        lookWbUnitForStage(stage),
        mulberry32(stage * 31 + 7),
        [],
      );
      expect(item.kind, `stage ${stage}`).toBe('sentence-builder');
      expect(item.source, `stage ${stage}`).toBe('own');
    }
  });

  it('a play draws one scene of one side and two of the other, in a shuffled place', () => {
    const places = new Set<number>();
    const drawn = new Set<string>();
    for (let seed = 0; seed < 200; seed++) {
      const item = playablePackItem(packItem(7), mulberry32(seed * 7919 + 13));
      if (item.kind !== 'value-check') throw new Error('kind changed');
      const scenes = item.scenes ?? [];
      expect(scenes.length).toBe(3);
      expect(new Set(scenes).size).toBe(3);
      expect(scenes.filter((id) => /^u7-a-\d+$/.test(id)).length).toBe(1);
      expect(scenes.filter((id) => /^u7-b-\d+$/.test(id)).length).toBe(2);
      expect(scenes[item.answer as number]).toMatch(/^u7-a-\d+$/);
      places.add(item.answer as number);
      for (const id of scenes) drawn.add(id);
    }
    // The answer is not always in the same place, and every scene of the set can come up.
    expect(places).toEqual(new Set([0, 1, 2]));
    expect(drawn.size).toBe(9);
  });

  it('leaves every other pack item exactly as it arrived', () => {
    const other = {
      kind: 'case-pair',
      skillId: 'en-lwb-case-pair',
      source: 'pack',
      prompt: 'Which letter goes with A?',
      letter: 'a',
      keyWord: 'apple',
      choices: ['b', 'a', 'e', 'g'],
      answer: 1,
    } as const;
    expect(playablePackItem(other, mulberry32(1))).toBe(other);
  });
});
