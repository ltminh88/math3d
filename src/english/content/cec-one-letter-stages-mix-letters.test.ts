// A stage that teaches one letter used to have that letter as the answer of every first-letter
// question, so a child could press the letter in the title without looking at the picture.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../learning/seeded-rng';
import { generateItem } from '../engine/item-generators';
import { ENGLISH_UNITS, unitForStage } from './units';

const ONE_LETTER = ENGLISH_UNITS.filter((unit) => /^[A-Z]$/.test(unit.title)).map(
  (unit) => unit.stage,
);

/** The first-letter questions of a stage: what they show and what they answer. */
function askedAt(stage: number, times = 200): { prompt: string; answer: string }[] {
  const unit = unitForStage(stage);
  const skillId = unit.skillIds.find((id) => id.startsWith('en-letters-'));
  if (!skillId) throw new Error(`stage ${stage} has no letters skill`);
  const rng = mulberry32(stage);
  return Array.from({ length: times }, () => {
    const item = generateItem(skillId, 'letter-pick', 2, unit, rng);
    if (item.kind !== 'letter-pick') throw new Error('expected letter-pick');
    return { prompt: item.prompt, answer: item.answer };
  });
}

describe('first-letter questions of the stages that teach one letter', () => {
  it('finds all of them', () => {
    expect(ONE_LETTER).toHaveLength(26);
  });

  it.each(ONE_LETTER)('stage %i asks about its own letter in about half of them only', (stage) => {
    const own = unitForStage(stage).title.toLowerCase();
    const share = askedAt(stage).filter(({ answer }) => answer === own).length / 200;
    expect(share).toBeGreaterThan(0.35);
    expect(share).toBeLessThan(0.7);
  });

  it('shows words the first seven stages have taught, and asks for the letter they begin with', () => {
    // Not the eighth, a review of them all: its list is the whole bank, so nothing could be missing.
    const taught = new Set(
      [1, 2, 3, 4, 5, 6, 7].flatMap((stage) => unitForStage(stage).words.map((w) => w.word)),
    );
    for (const stage of ONE_LETTER) {
      const own = new Set(unitForStage(stage).words.map((w) => w.word));
      for (const { prompt, answer } of askedAt(stage)) {
        expect(prompt[0]).toBe(answer);
        expect(taught.has(prompt) || own.has(prompt), `${prompt} at stage ${stage}`).toBe(true);
      }
    }
  });
});
