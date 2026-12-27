// The number a child has just found takes the place of its "?" in the story, whichever way the
// question asked for it: typed on the pad, or picked among the garden's seed packets.
import { describe, expect, it } from 'vitest';
import { defineStrings } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { buildGardenItem, GARDEN_SKILLS } from '../../levels/garden/garden-item-draw';
import { gardenPromptRenderer } from '../../levels/garden/garden-prompt-render';
import { gardenStrings } from '../../levels/garden/garden-strings';
import { formatNumber } from '../../numbers/numbers-format';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import type { ReasoningStep } from '../../reasoning/reasoning-types';
import { fillNextBlank } from './pattern-story-blanks';

const prompt = { key: 'askNumber' };
const typed = (answer: number): ReasoningStep => ({ kind: 'number', prompt, answer });
const pickOf = (labels: { key: string; params?: { n: number } }[]): ReasoningStep => ({
  kind: 'choice',
  prompt,
  // The right one is the last of them.
  options: labels.map((label, i) => ({ id: `${i}`, label, correct: i === labels.length - 1 })),
});
const packets = (...numbers: number[]): ReasoningStep =>
  pickOf(numbers.map((n) => ({ key: 'gardenPacket', params: { n } })));

describe('a pattern whose blanks fill themselves in', () => {
  it('puts a typed number and a picked one in place of the first blank', () => {
    expect(fillNextBlank('Đếm tiếp: 4, 8, ?, 16, ?', typed(12))).toBe('Đếm tiếp: 4, 8, 12, 16, ?');
    expect(fillNextBlank('Đếm tiếp: ?, 8, 12', packets(6, 5, 4))).toBe('Đếm tiếp: 4, 8, 12');
  });

  it('writes a large number the way the game writes it', () => {
    expect(fillNextBlank('Đếm tiếp: 900, ?', typed(1000))).toBe('Đếm tiếp: 900, 1\u202f000');
  });

  it('leaves the question mark of a sentence alone', () => {
    expect(fillNextBlank('Số nào còn thiếu? 5, ?, 15', typed(10))).toBe(
      'Số nào còn thiếu? 5, 10, 15',
    );
  });

  it('leaves the story as it is when a step settles no number', () => {
    const story = 'Đếm tiếp: 4, ?';
    expect(fillNextBlank(story, pickOf([{ key: 'odd' }, { key: 'even' }]))).toBe(story);
    expect(fillNextBlank(story, { kind: 'verdict', prompt, statement: prompt, answer: true })).toBe(
      story,
    );
  });

  it('tells every pattern of the garden to its end once the steps are done', () => {
    const render = gardenPromptRenderer(gardenStrings(defineStrings));
    const wrong: string[] = [];
    const asking = new Set<string>();
    for (const skill of GARDEN_SKILLS.filter((id) => id.startsWith('pattern-')))
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 1; seed <= 100; seed++) {
          const item = buildGardenItem(skill, mulberry32(seed), tier);
          const asked = render(item.story);
          const told = playableSteps(item).reduce(
            (story, step) => fillNextBlank(story, step),
            asked,
          );
          // The row of flowers has no story in numbers: its blanks are in the picture.
          if (!asked.includes('?')) {
            if (told !== asked) wrong.push(`${skill} ${tier}: ${told}`);
            continue;
          }
          if (!told.endsWith(item.work.map(formatNumber).join(', ')))
            wrong.push(`${tier}: ${told}`);
          asking.add(`tier ${tier}: ${item.steps[0]?.kind}`);
        }
    expect(wrong.slice(0, 5), `${wrong.length} stories`).toEqual([]);
    expect([...asking].sort()).toEqual(['tier 1: choice', 'tier 2: number', 'tier 3: number']);
  });
});
