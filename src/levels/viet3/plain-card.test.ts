// What the card of a question without a text beside it learns about its own words: what there is to
// read stands on a line of its own, and answers that are sentences are marked as such.
import { beforeEach, describe, expect, it } from 'vitest';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { wordsForSkill } from '../../practice/words-for-skill';
import type { PromptRef } from '../../reasoning/reasoning-types';
import { openSmallPage, type SmallElement } from '../../ui/kit/small-dom-for-tests';
import { createStepCard } from '../../ui/kit/step-card';
import { viet3ItemForStage } from '../../viet3/viet3-generators';
import type { Viet3Item } from '../../viet3/viet3-item';
import type { ReasoningRoundPlan } from '../shared/reasoning-round-slot';
import { PLAIN_CARD } from './plain-card';

const TIERS: readonly SkillTier[] = [1, 2, 3];
const SEEDS = Array.from({ length: 60 }, (_, seed) => seed);

beforeEach(() => void openSmallPage());

function shown(item: Viet3Item, render = wordsForSkill(item.skillId)): SmallElement {
  const { element } = createStepCard(item, { onComplete: () => {}, render });
  PLAIN_CARD.onRoundShown(element, { item } as unknown as ReasoningRoundPlan);
  return element as unknown as SmallElement;
}

/** A card with these answers on its buttons. */
function choiceOf(answers: readonly string[]): SmallElement {
  const own = viet3ItemForStage(3, mulberry32(1), 1);
  const options = answers.map((key, at) => ({ id: key, label: { key }, correct: at === 0 }));
  const step = { kind: 'choice', prompt: { key: '' }, options } as Viet3Item['steps'][number];
  return shown({ ...own, story: { key: 'asked' }, steps: [step] }, ({ key }: PromptRef) => key);
}

describe('the card of a question without a text', () => {
  it('knows from its answers how much room they take', () => {
    const marks = new Map<string, Set<string | undefined>>();
    for (const tier of TIERS)
      for (const seed of SEEDS) {
        const item = viet3ItemForStage(3, mulberry32(seed), tier);
        const mark = shown(item).dataset.answers;
        marks.set(item.kind, (marks.get(item.kind) ?? new Set()).add(mark));
      }
    expect(Object.fromEntries([...marks].map(([kind, seen]) => [kind, [...seen]]))).toEqual({
      'sentence-kind': ['phrases'],
      'end-mark': ['phrases'],
      'order-sentence': ['sentences'],
      'which-sentence': ['sentences'],
      'wrong-mark': ['sentences'],
    });
  });

  it('knows how much room the answers of stage 8 take', () => {
    const marks = new Map<string, Set<string | undefined>>();
    for (const tier of TIERS)
      for (const seed of SEEDS) {
        const item = viet3ItemForStage(8, mulberry32(seed), tier);
        const mark = shown(item).dataset.answers;
        marks.set(item.kind, (marks.get(item.kind) ?? new Set()).add(mark));
      }
    expect(Object.fromEntries([...marks].map(([kind, seen]) => [kind, [...seen]]))).toEqual({
      'sentence-purpose': ['words'],
      'which-purpose': ['sentences'],
      'mark-in-blank': ['phrases'],
      'fits-the-moment': ['sentences'],
    });
  });

  it('gives a sentence tapped in, and a board of cards, the whole width of stage 2', () => {
    const marks = new Map<string, Set<string | undefined>>();
    for (const tier of TIERS)
      for (const seed of SEEDS) {
        const item = viet3ItemForStage(2, mulberry32(seed), tier);
        const mark = shown(item).dataset.answers;
        marks.set(item.kind, (marks.get(item.kind) ?? new Set()).add(mark));
      }
    expect(marks.get('word-in-sentence')).toEqual(new Set(['sentences']));
    expect(marks.get('two-in-sentence')).toEqual(new Set(['sentences']));
    expect(marks.get('sort-words')).toEqual(new Set(['sentences']));
  });

  it('lets short words stand side by side, and goes by the longest answer', () => {
    expect(choiceOf(['ngủ', 'nghỉ ngơi', 'ghế']).dataset.answers).toBe('words');
    expect(choiceOf(['ngủ', 'nghiêng về', 'ghế']).dataset.answers).toBe('phrases');
    expect(choiceOf(['ngủ', 'nghỉ ngơi', 'con nghé nhỏ']).dataset.answers).toBe('phrases');
    expect(choiceOf(['Vâng ạ.', 'ngủ', 'con nghé nhỏ']).dataset.answers).toBe('sentences');
    expect(choiceOf(['Ai đó?', 'ngủ']).dataset.answers).toBe('sentences');
    expect(choiceOf(['A, bố!', 'ngủ']).dataset.answers).toBe('sentences');
  });

  it('puts the sentence to read under the command, on a line of its own', () => {
    let read = 0;
    for (const seed of SEEDS) {
      const item = viet3ItemForStage(3, mulberry32(seed), 1);
      const card = shown(item);
      const [command, sentence] = wordsForSkill(item.skillId)(item.story).split('\n');
      expect(sentence).toBeTruthy();
      expect(card.querySelectorAll('.viet1-word-line').map((line) => line.textContent)).toEqual([
        sentence,
      ]);
      expect(card.querySelector('.kit-step-card__story')?.textContent).toBe(
        `${command} ${sentence}`,
      );
      read += 1;
    }
    expect(read).toBe(SEEDS.length);
  });
});
