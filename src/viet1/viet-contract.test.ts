// The contract stage screen and daily practice join on to: a build question is an `order`
// step whose nine tiles lie in three rows, a Vietnamese item is a grade-1 item whose picture
// is its scene, and its skill is known to the shared lookup without entering the grade-3
// catalog.
import { describe, expect, it } from 'vitest';
import { grade1Hint } from '../grade1/grade1-hints';
import { mulberry32 } from '../learning/seeded-rng';
import { isSkillId, SKILL_CATALOG, skillEntry } from '../learning/skill-catalog';
import type { SkillTier } from '../learning/skill-tiers';
import { itemSignature } from '../practice/item-fingerprint';
import { itemForSkill } from '../practice/item-for-skill';
import { wordsForSkill } from '../practice/words-for-skill';
import { isStepAnswerCorrect } from '../reasoning/reasoning-step-answers';
import { answerText } from '../ui/kit/step-answer-text';
import { TONE_NAMES, type Tone } from './syllable';
import { type VietItem, vietItemForStage } from './viet-generators';
import { isVietSkill, vietItemForSkill } from './viet-item-for-skill';
import { VIET1_ENTRIES } from './viet-skill-entries';
import { renderVietPrompt } from './viet-strings';
import { VIET1_WRITTEN_STAGES } from './viet1-readiness';

const TIERS: readonly SkillTier[] = [1, 2, 3];
const items = (stage: number, tier: SkillTier, seeds = 400): VietItem[] =>
  Array.from({ length: seeds }, (_, seed) =>
    vietItemForStage(stage, mulberry32(seed * 31 + stage), tier, { voice: true }),
  );
const all = (): VietItem[] =>
  [1, 2, 3, 4].flatMap((stage) => TIERS.flatMap((t) => items(stage, t)));

describe('the build question as an order step with rows', () => {
  it('nine tiles in three rows, three answers joining to the word', () => {
    let builds = 0;
    for (const item of all()) {
      for (const step of item.steps) {
        expect(step.kind).not.toBe('build-syllable');
        if (step.kind !== 'order' || !step.rows) continue;
        builds += 1;
        const { initials, rhymes, tones } = step.rows;
        expect([initials.length, rhymes.length, tones.length]).toEqual([3, 3, 3]);
        const tileTexts = step.tiles.map((tile) => renderVietPrompt(tile));
        expect(tileTexts).toEqual([...initials, ...rhymes, ...tones]);
        expect(step.answer).toHaveLength(3);
        expect(isStepAnswerCorrect(step, [...step.answer])).toBe(true);
        expect(answerText(step, renderVietPrompt)).toBe(item.word);
        const tone = (Object.keys(TONE_NAMES) as Tone[]).find(
          (one) => TONE_NAMES[one] === tones[(step.answer[2] as number) - 6],
        );
        expect(tone).toBeTruthy();
      }
    }
    expect(builds).toBeGreaterThan(100);
  });

  it('the fingerprint counts the three right tiles, never the decoys', () => {
    const item = all().find(
      (one) => one.steps[0]?.kind === 'order' && one.steps[0].rows,
    ) as VietItem;
    const step = item.steps[0] as Extract<VietItem['steps'][number], { kind: 'order' }>;
    const decoyAt = step.tiles.findIndex((_, at) => !step.answer.includes(at));
    const changed: VietItem = {
      ...item,
      steps: [
        {
          ...step,
          tiles: step.tiles.map((tile, at) =>
            at === decoyAt ? { key: 'word', params: { word: 'zzz' } } : tile,
          ),
        },
      ],
    };
    expect(itemSignature(changed)).toBe(itemSignature(item));
  });
});

describe('a Vietnamese item is a grade-1 item', () => {
  it('scene, hints, numbers and asks carry what the run planner reads', () => {
    for (const item of all()) {
      expect(item).not.toHaveProperty('picture');
      expect(item.numbers).toBe(item.word);
      expect(item.asks).toEqual([item.kind]);
      expect(item.hints).toHaveLength(item.steps.length);
      for (const pair of item.hints) expect(pair).toHaveLength(2);
      if (item.scene) {
        expect(item.scene.kind).toBe('g1-word-picture');
        if (item.scene.kind === 'g1-word-picture')
          expect(item.scene.pictures.length).toBeGreaterThanOrEqual(1);
      }
    }
    const pictured = all().filter((item) => item.scene);
    expect(pictured.length).toBeGreaterThan(100);
  });

  it('the same word with another picture is another question', () => {
    const item = all().find((one) => one.kind === 'true-false' && one.scene) as VietItem;
    const other: VietItem = {
      ...item,
      scene: { kind: 'g1-word-picture', pictures: ['🛸'] },
    };
    expect(itemSignature(other)).not.toBe(itemSignature(item));
  });

  it('a picture button draws its picture and is named by its word', () => {
    let buttons = 0;
    for (const item of all())
      for (const step of item.steps)
        if (step.kind === 'choice')
          for (const option of step.options)
            if (option.drawing) {
              buttons += 1;
              expect(option.drawing.startsWith('picture:')).toBe(true);
              expect(renderVietPrompt(option.label)).toBe(option.id);
              expect(renderVietPrompt(option.label)).not.toContain('svg:');
            }
    expect(buttons).toBeGreaterThan(100);
  });
});

describe('the shared lookup knows the Vietnamese skills', () => {
  it('entries stand beside grade 1, never in the grade-3 catalog', () => {
    expect(VIET1_ENTRIES.map((entry) => entry.id)).toEqual(
      VIET1_WRITTEN_STAGES.map((stage) => `viet1-stage${stage}`),
    );
    for (const entry of VIET1_ENTRIES) {
      expect(SKILL_CATALOG.some((one) => one.id === entry.id)).toBe(false);
      expect(skillEntry(entry.id)).toBe(entry);
      expect(isSkillId(entry.id)).toBe(true);
      expect(isVietSkill(entry.id)).toBe(true);
    }
    expect(isVietSkill('g1-count-to-5')).toBe(false);
  });

  it('item, words and hints come through the shared doors', () => {
    for (const entry of VIET1_ENTRIES)
      for (const tier of TIERS) {
        const item = itemForSkill(entry.id, mulberry32(7), tier) as VietItem;
        expect(item.skillId).toBe(entry.id);
        expect(item.kind).toBeTruthy();
        expect(vietItemForSkill(entry.id, mulberry32(7), tier).skillId).toBe(entry.id);
        const words = wordsForSkill(entry.id);
        expect(words(item.story)).toBe(renderVietPrompt(item.story));
        expect(words(item.story)).not.toBe('');
        expect(grade1Hint(item, 2, 0)).toBe(renderVietPrompt(item.hints[0]?.[0] as never));
        expect(grade1Hint(item, 3, 0)).toBe(renderVietPrompt(item.hints[0]?.[1] as never));
      }
    expect(() => vietItemForSkill('g1-count-to-5', mulberry32(1), 1)).toThrow();
  });
});
