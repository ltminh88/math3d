// The line over the steps says what a tap on the board does. A tap on a lettered shape or block
// chooses it, so "Chạm vào đáp án trên bảng" is right there; a tap on a corner only lays the ê-ke
// on it, and a child who read that a tap chooses found "Xong" still asleep.
import { describe, expect, it } from 'vitest';
import { defineStrings } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { buildValleyRounds, type ValleyRound } from './valley-round-flow';
import { VALLEY_KIND } from './valley-round-plan';
import { answerPrompt } from './valley-round-texts';
import { valleyStrings } from './valley-strings';

const vs = valleyStrings(defineStrings);

const rounds: ValleyRound[] = Object.keys(VALLEY_KIND).flatMap((skillId) =>
  ([1, 2, 3] as SkillTier[]).flatMap((tier) =>
    Array.from({ length: 40 }, (_, seed) =>
      buildValleyRounds([{ skillId, tier }], mulberry32(seed)),
    ).flat(),
  ),
);
const chosenBy = (round: ValleyRound): Set<string> =>
  new Set(round.layout.targets.filter((t) => t.option).map((t) => t.kind));

describe('what the valley says a tap on the board does', () => {
  it('a corner with a letter is tested by a tap and chosen by its card', () => {
    const corners = rounds.filter((round) => chosenBy(round).has('corner'));
    expect(corners.length).toBeGreaterThan(20);
    expect(new Set(corners.map((round) => answerPrompt(vs, round)))).toEqual(
      new Set([vs('testCorners')]),
    );
    expect(vs('testCorners')).toContain('ê-ke');
  });

  it('a shape or a block with a letter is chosen by a tap', () => {
    const shapes = rounds.filter(
      (round) => chosenBy(round).size > 0 && !chosenBy(round).has('corner'),
    );
    expect(shapes.length).toBeGreaterThan(20);
    expect(new Set(shapes.map((round) => answerPrompt(vs, round)))).toEqual(
      new Set([vs('tapShapes')]),
    );
  });

  it('a board without lettered answers sends the child to the question', () => {
    const others = rounds.filter((round) => chosenBy(round).size === 0);
    expect(others.length).toBeGreaterThan(20);
    expect(new Set(others.map((round) => answerPrompt(vs, round)))).toEqual(
      new Set([vs('answerNow')]),
    );
  });
});
