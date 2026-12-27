// What every question of grade-1 maths keeps to, whoever wrote it: the numbers of its block, one
// right answer, a sentence a child of six can take in, hints that never give the answer away, both
// languages. A new skill is held to all of it as soon as it stands in its block's list.
import { afterEach, describe, expect, it } from 'vitest';
import { type Language, setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import { SKILL_CATALOG } from '../learning/skill-catalog';
import type { SkillEntry } from '../learning/skill-entry';
import { itemFingerprint } from '../practice/item-fingerprint';
import { playableSteps } from '../reasoning/reasoning-step-answers';
import type { PromptRef, ReasoningStep } from '../reasoning/reasoning-types';
import { COUNTABLE_THING_IDS, COUNTABLE_THINGS } from './countable-things';
import type { Grade1Item } from './grade1-item';
import { grade1ItemForSkill } from './grade1-item-for-skill';
import { GRADE1_ENTRIES } from './grade1-skill-entries';
import { blockOfStage, GRADE1_BLOCKS, GRADE1_READY_STAGES, GRADE1_STAGES } from './grade1-stages';
import { GRADE1_WORD_TABLES, hasGrade1Words, renderGrade1Prompt } from './grade1-words';
import { hasGrade1Picture } from './pictures/grade1-picture-registry';

const TIERS = [1, 2, 3] as const;
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);
const LANGUAGES: readonly Language[] = ['vi', 'en'];

/** The largest number a block works with; shapes, places and time name no number to work with. */
const LARGEST: Readonly<Record<number, number>> = { 1: 10, 2: 10, 3: 100, 4: 100, 5: 100, 6: 100 };
const LONGEST_QUESTION = 45;
const LONGEST_WORD_PROBLEM = 70;
const LONGEST_HINT = 79;

const stageOfSkill = (id: string): number | undefined =>
  GRADE1_STAGES.find((row) => row.skills.includes(id))?.stage;

const everyItem = (id: string, look: (item: Grade1Item, where: string) => void): void => {
  for (const tier of TIERS)
    for (const seed of SEEDS)
      look(grade1ItemForSkill(id, mulberry32(seed), tier), `${id} tier ${tier} seed ${seed}`);
};

/** The words of a step a child reads: its prompt and whatever stands on its answers. */
function wordsOfStep(step: ReasoningStep): readonly PromptRef[] {
  const own = step.prompt.key ? [step.prompt] : [];
  if (step.kind === 'choice' || step.kind === 'multi')
    return [...own, ...step.options.map((o) => o.label)];
  if (step.kind === 'verdict') return [...own, step.statement];
  if (step.kind === 'order') return [...own, ...step.tiles];
  if (step.kind === 'match') return [...own, ...step.left, ...step.right.map((o) => o.label)];
  return own;
}

const numbersIn = (prompt: PromptRef): readonly number[] =>
  Object.values(prompt.params ?? {}).filter((v): v is number => typeof v === 'number');

/** The number that answers the step, typed or on a button; null when it is no number. */
function numberThatAnswers(step: ReasoningStep): number | null {
  if (step.kind === 'number') return step.answer;
  if (step.kind !== 'choice') return null;
  const right = step.options.find((o) => o.correct);
  const label = right ? renderGrade1Prompt(right.label) : '';
  return /^\d+$/.test(label) ? Number(label) : null;
}

const longest = (entry: SkillEntry): number =>
  entry.family === 'word-problem' ? LONGEST_WORD_PROBLEM : LONGEST_QUESTION;

afterEach(() => setLanguage('vi'));

describe('the list of grade-1 skills', () => {
  it('has ids of its own that no other skill of the game uses', () => {
    const ids = GRADE1_ENTRIES.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^g1-[a-z0-9-]{1,36}$/);
    const others = new Set(SKILL_CATALOG.map((s) => s.id));
    expect(ids.filter((id) => others.has(id))).toEqual([]);
  });

  it('asks every skill in exactly one stage, and only skills that exist', () => {
    const asked = GRADE1_STAGES.flatMap((row) => row.skills);
    expect([...asked].sort()).toEqual(GRADE1_ENTRIES.map((s) => s.id).sort());
  });
});

describe('the stages of grade-1 maths', () => {
  it('stand in order, each in a block, with a name and a sentence of VLM', () => {
    const numbers = GRADE1_STAGES.map((row) => row.stage);
    expect(numbers).toEqual([...new Set(numbers)].sort((a, b) => a - b));
    for (const stage of numbers) {
      expect(blockOfStage(stage), `stage ${stage}`).toBeDefined();
      expect(hasGrade1Words(`stage${stage}`), `name of stage ${stage}`).toBe(true);
      expect(hasGrade1Words(`guide${stage}`), `guide of stage ${stage}`).toBe(true);
    }
  });

  it('have blocks that follow each other without a gap', () => {
    let next = 1;
    for (const { block, from, to } of GRADE1_BLOCKS) {
      expect(from, `block ${block}`).toBe(next);
      expect(hasGrade1Words(`block${block}`)).toBe(true);
      next = to + 1;
    }
  });

  it('are only ready when they have questions', () => {
    const written = GRADE1_STAGES.map((row) => row.stage);
    expect(GRADE1_READY_STAGES.filter((stage) => !written.includes(stage))).toEqual([]);
  });

  it('ask at least 48 different questions at the first tier and 48 more above it', () => {
    for (const { stage, skills } of GRADE1_STAGES) {
      const met = (tiers: readonly (1 | 2 | 3)[]): number =>
        new Set(
          skills.flatMap((id) =>
            tiers.flatMap((tier) =>
              SEEDS.map((seed) => itemFingerprint(grade1ItemForSkill(id, mulberry32(seed), tier))),
            ),
          ),
        ).size;
      expect(met([1]), `stage ${stage}, first tier`).toBeGreaterThanOrEqual(48);
      expect(met([2, 3]), `stage ${stage}, higher tiers`).toBeGreaterThanOrEqual(48);
    }
  });
});

describe('the words of grade-1 maths', () => {
  it('keep every key in one table only', () => {
    const keys = GRADE1_WORD_TABLES.flatMap((table) => table.keys);
    expect(keys.filter((key, i) => keys.indexOf(key) !== i)).toEqual([]);
  });

  it('name every thing by its own picture and its own word', () => {
    for (const field of ['picture', 'vi', 'en'] as const) {
      const all = COUNTABLE_THING_IDS.map((id) => COUNTABLE_THINGS[id][field]);
      expect(new Set(all).size, field).toBe(all.length);
    }
  });
});

describe.each(GRADE1_ENTRIES.map((entry) => [entry.id, entry] as const))('%s', (id, entry) => {
  const largest = LARGEST[blockOfStage(stageOfSkill(id) ?? 0)?.block ?? 0] ?? 0;

  it('is dealt alike for the same seed', () => {
    for (const tier of TIERS)
      expect(grade1ItemForSkill(id, mulberry32(7), tier)).toEqual(
        grade1ItemForSkill(id, mulberry32(7), tier),
      );
  });

  it('stays within the numbers of its block and has one right answer', () => {
    everyItem(id, (item, where) => {
      expect(item.skillId, where).toBe(id);
      expect(item.steps.length, where).toBeGreaterThan(0);
      for (const step of item.steps) {
        const shown = [...numbersIn(item.story), ...wordsOfStep(step).flatMap(numbersIn)];
        for (const n of shown) {
          expect(n, where).toBeGreaterThanOrEqual(0);
          expect(n, where).toBeLessThanOrEqual(largest);
        }
        if (step.kind === 'number') {
          expect(Number.isInteger(step.answer), where).toBe(true);
          expect(step.answer, where).toBeGreaterThanOrEqual(0);
          expect(step.answer, where).toBeLessThanOrEqual(largest);
        }
        if (step.kind !== 'choice') continue;
        expect(step.options.filter((o) => o.correct).length, where).toBe(1);
        const labels = step.options.map((o) => renderGrade1Prompt(o.label));
        expect(new Set(labels).size, where).toBe(labels.length);
      }
    });
  });

  it('has a picture that can be drawn, when it has one', () => {
    everyItem(id, (item, where) => {
      if (item.scene) expect(hasGrade1Picture(item.scene.kind), where).toBe(true);
    });
  });

  it.each(LANGUAGES)('is one short sentence a child can take in (%s)', (language) => {
    setLanguage(language);
    everyItem(id, (item, where) => {
      expect(hasGrade1Words(item.story.key), where).toBe(true);
      if (language === 'vi')
        expect(renderGrade1Prompt(item.story).length, where).toBeLessThanOrEqual(longest(entry));
      for (const words of item.steps.flatMap(wordsOfStep))
        expect(hasGrade1Words(words.key), `${where}: ${words.key}`).toBe(true);
    });
  });

  it.each(LANGUAGES)('has two hints for each step, and none tells the answer (%s)', (language) => {
    setLanguage(language);
    everyItem(id, (item, where) => {
      const steps = playableSteps(item);
      expect(item.hints.length, where).toBe(steps.length);
      const inSight = new Set(numbersIn(item.story));
      steps.forEach((step, i) => {
        const [look, plan] = item.hints[i] as (typeof item.hints)[number];
        for (const hint of [look, plan]) {
          expect(hasGrade1Words(hint.key), `${where}: ${hint.key}`).toBe(true);
          expect(renderGrade1Prompt(hint).length, `${where}: ${hint.key}`).toBeLessThanOrEqual(
            LONGEST_HINT,
          );
          // Counting words of the hint itself count too: "1, 2, 3…" says three to a child who hears it.
          const said = (renderGrade1Prompt(hint).match(/\d+/g) ?? []).map(Number);
          const answer = numberThatAnswers(step);
          if (answer !== null && !inSight.has(answer))
            expect(said, `${where}: ${hint.key}`).not.toContain(answer);
        }
        if (step.kind === 'number') inSight.add(step.answer);
      });
    });
  });
});
