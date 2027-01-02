// What every question of a stage about words and sentences has to keep, whichever stage it is.
import { afterEach, describe, expect, it } from 'vitest';
import { grade1Hint } from '../grade1/grade1-hints';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { answerOf, planStageRun } from '../levels/math1/math1-run-plan';
import type { LevelLearning } from '../levels/shared/level-types';
import type { ReasoningRoundPlan } from '../levels/shared/reasoning-round-slot';
import { itemFingerprint, itemSignature } from '../practice/item-fingerprint';
import { itemForSkill } from '../practice/item-for-skill';
import { wordsForSkill } from '../practice/words-for-skill';
import type { PromptRef } from '../reasoning/reasoning-types';
import { answerText } from '../ui/kit/step-answer-text';
import { isReadingSkill } from './reading-stages';
import type { Viet3Item } from './viet3-item';
import { VIET3_WRITTEN_STAGES } from './viet3-readiness';
import { viet3SkillId } from './viet3-stages';

const TIERS: readonly SkillTier[] = [1, 2, 3];
const LANGUAGES = ['vi', 'en'] as const;
const STAGES = VIET3_WRITTEN_STAGES.filter((stage) => !isReadingSkill(viet3SkillId(stage)));

const items = (stage: number, tier: SkillTier, seeds = 500): Viet3Item[] =>
  Array.from(
    { length: seeds },
    (_, seed) =>
      itemForSkill(
        viet3SkillId(stage),
        mulberry32(seed * 31 + stage * 7 + tier),
        tier,
      ) as Viet3Item,
  );

/** Three runs one after the other for twelve children at each of the three steps. */
function runsOf(stage: number): { rounds: ReasoningRoundPlan[]; previous: number[] }[] {
  const skillId = viet3SkillId(stage);
  return [0, 3, 5].flatMap((box) =>
    Array.from({ length: 12 }, (_, child) => {
      const rng = mulberry32(child + 1);
      let previous: number[] = [];
      return Array.from({ length: 3 }, () => {
        const before = previous;
        const learning = {
          stats: () => ({ [`sk:${skillId}`]: { box, correct: 1, wrong: 0, seen: before } }),
          rng,
          lastRun: { previous: before, record: () => {} },
        } as unknown as LevelLearning;
        const rounds = planStageRun(learning, 8, [skillId]);
        previous = rounds.map(({ item }) => itemFingerprint(item));
        return { rounds, previous: before };
      });
    }).flat(),
  );
}

afterEach(() => setLanguage('vi'));

it('has stages to look at', () => expect(STAGES.length).toBeGreaterThan(0));

describe.each(STAGES)('stage %i', (stage) => {
  const render = wordsForSkill(viet3SkillId(stage));
  const all = TIERS.flatMap((tier) => items(stage, tier));

  it('asks at least 48 different questions at the first step and 48 after it', () => {
    const prints = (tiers: readonly SkillTier[]): number =>
      new Set(
        tiers.flatMap((tier) =>
          items(stage, tier, 1500).map((item) => itemSignature({ ...item, tier: 1 })),
        ),
      ).size;
    expect(prints([1])).toBeGreaterThanOrEqual(48);
    expect(prints([2, 3])).toBeGreaterThanOrEqual(48);
  });

  it.each(LANGUAGES)('prints every line of a card in %s, and no two answers alike', (language) => {
    setLanguage(language);
    for (const item of all) {
      const step = item.steps[0];
      const refs: PromptRef[] =
        step?.kind === 'choice' || step?.kind === 'multi'
          ? step.options.map(({ label }) => label)
          : step?.kind === 'order'
            ? [...step.tiles]
            : step?.kind === 'match'
              ? [...step.left, ...step.right.map(({ label }) => label)]
              : [];
      expect(refs.length, itemSignature(item)).toBeGreaterThanOrEqual(3);
      const lines = refs.map(render);
      expect(new Set(lines).size, lines.join(' | ')).toBe(lines.length);
      for (const line of [render(item.story), ...lines]) {
        expect(line.trim()).not.toBe('');
        expect(line, line).not.toMatch(/[{}]|undefined/);
      }
    }
  });

  it.each(LANGUAGES)('gives three hints in %s that never print the answer', (language) => {
    setLanguage(language);
    for (const item of all) {
      const step = item.steps[0];
      if (!step) throw new Error('no step');
      const answer = answerText(step, render).toLowerCase();
      for (const rung of [1, 2, 3] as const) {
        const line = grade1Hint(item, rung, 0) ?? '';
        expect(line.length, line).toBeGreaterThan(0);
        expect(line.length, line).toBeLessThanOrEqual(79);
        // Two answers named side by side give neither away; one alone would.
        const others =
          step.kind === 'choice'
            ? step.options.filter(({ correct }) => !correct).map(({ label }) => render(label))
            : [];
        if (line.toLowerCase().includes(answer))
          expect(
            others.every((other) => line.toLowerCase().includes(other.toLowerCase())),
            `${line} / ${answer}`,
          ).toBe(true);
      }
    }
  });

  it('asks eight questions a run, none twice, and none of the run before', () => {
    for (const { rounds, previous } of runsOf(stage)) {
      const prints = rounds.map(({ item }) => itemFingerprint(item));
      expect(rounds).toHaveLength(8);
      expect(new Set(prints).size).toBe(8);
      expect(new Set(rounds.map(({ item }) => (item as Viet3Item).numbers)).size).toBe(8);
      expect(prints.filter((one) => previous.includes(one))).toEqual([]);
    }
  });

  it('lets its kinds of question take turns in every run', () => {
    const kindsAt = new Map(
      TIERS.map((tier) => [tier, new Set(items(stage, tier).map(({ kind }) => kind))]),
    );
    for (const { rounds } of runsOf(stage)) {
      const asked = rounds.map(({ item }) => (item as Viet3Item).kind);
      const kinds = kindsAt.get(rounds[0]?.tier as SkillTier) ?? new Set();
      // How many kinds each step of a stage asks, written out: stage 8 asks one kind at
      // its first step and three after it.
      const kindsWanted: Readonly<Record<number, readonly [number, number]>> = {
        2: [3, 2],
        3: [2, 3],
        4: [2, 2],
        8: [1, 3],
      };
      const tier = rounds[0]?.tier as SkillTier;
      expect(kinds.size).toBe(kindsWanted[stage]?.[tier === 1 ? 0 : 1]);
      for (const kind of kinds)
        expect(
          asked.filter((one) => one === kind).length,
          `${kind} in ${asked.join(', ')}`,
        ).toBeGreaterThanOrEqual(Math.floor(8 / kinds.size));
    }
  });

  it('never has the same right answer three times in a row', () => {
    for (const { rounds } of runsOf(stage)) {
      const answers = rounds.map(({ item }) => answerOf(item));
      for (let at = 2; at < answers.length; at++)
        expect(new Set(answers.slice(at - 2, at + 1)).size, answers.join(', ')).toBeGreaterThan(1);
    }
  });
});

describe('the fingerprint of a grade-3 question', () => {
  it('counts the cards in their right order, not where they lie', () => {
    const item = items(3, 2).find(({ kind }) => kind === 'order-sentence') as Viet3Item;
    const step = item.steps[0];
    if (step?.kind !== 'order') throw new Error('no cards');
    const last = step.tiles.length - 1;
    const turned: Viet3Item = {
      ...item,
      steps: [
        { ...step, tiles: [...step.tiles].reverse(), answer: step.answer.map((at) => last - at) },
      ],
    };
    expect(itemSignature(turned)).toBe(itemSignature(item));
  });
});

describe('a stage 3 run', () => {
  it('never asks about the same sentence twice, at any step', () => {
    for (const box of [1, 3, 5])
      for (let seed = 1; seed <= 300; seed++) {
        const learning = {
          stats: () => ({ 'sk:viet3-stage3': { box, correct: 1, wrong: 0, seen: [] } }),
          rng: mulberry32(seed * 17 + box),
        } as unknown as LevelLearning;
        const asked = planStageRun(learning, 8, ['viet3-stage3']).map(({ item }) =>
          String((item as Viet3Item).numbers ?? '').replace(/[.?!]$/, ''),
        );
        expect(new Set(asked).size, `box ${box} seed ${seed}: ${asked.join(' | ')}`).toBe(
          asked.length,
        );
      }
  });
});
