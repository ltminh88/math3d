// Every wrong-answer explanation, in both languages: no leftover {param}
// placeholders, a number step's answer is never stated when it is not
// already in the story or the question, and the "how many full cars" step
// never gets the "one more car" fallback.
import { afterEach, describe, expect, test } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import { SKILL_CATALOG } from '../learning/skill-catalog';
import type { SkillTier } from '../learning/skill-tiers';
import type { StepAnswer } from '../reasoning/reasoning-step-answers';
import { itemForSkill } from './item-for-skill';
import type { PracticeItem } from './practice-scene';
import { explainWrongAnswer } from './wrong-answer-explanation';
import { twa } from './wrong-answer-strings';

afterEach(() => setLanguage('vi'));

/** Numbers the child can already see: story, step prompt and scene values. */
function visibleNumbers(item: PracticeItem, prompt: unknown): Set<number> {
  const text = JSON.stringify([item.story, prompt, item.scene ?? null]).replace(
    /(\d)[\s\u202F](?=\d{3}\b)/g,
    '$1',
  );
  return new Set((text.match(/\d+(?:\.\d+)?/g) ?? []).map(Number));
}

/** Standalone number tokens in rendered feedback (grouping spaces removed). */
function statedNumbers(text: string): Set<number> {
  const flat = text.replace(/(\d)[\s\u202F](?=\d{3}\b)/g, '$1');
  return new Set((flat.match(/\d+(?:\.\d+)?/g) ?? []).map(Number));
}

function sweep(skillIds: string[]): string[] {
  const violations: string[] = [];
  for (const skillId of skillIds)
    for (const tier of [1, 2, 3] as SkillTier[])
      for (let seed = 1; seed <= 100; seed++) {
        const item = itemForSkill(skillId, mulberry32(seed), tier);
        item.steps.forEach((step, stepIndex) => {
          const wrongs: StepAnswer[] =
            step.kind === 'number'
              ? [step.answer + 1, step.answer + 10, step.answer - 1, step.answer + 100].filter(
                  (w) => w >= 0 && w !== step.answer,
                )
              : step.kind === 'choice'
                ? step.options.filter((o) => !o.correct).map((o) => o.id)
                : step.kind === 'verdict'
                  ? [!step.answer]
                  : [];
          for (const answer of wrongs) {
            const out = explainWrongAnswer({
              skillId,
              tier,
              item,
              stepIndex,
              answer,
              missNumber: 1,
            });
            if (!out) continue;
            const where = `${skillId} t${tier} seed${seed} step${stepIndex} ${out.key}`;
            if (step.prompt.key === 'askFull' && out.key === 'remCeilFallback')
              violations.push(`${where}: askFull got the one-more-car fallback`);
            for (const lang of ['vi', 'en'] as const) {
              setLanguage(lang);
              const text = twa(out.key, out.params);
              if (text.includes('{') || text.includes('}'))
                violations.push(`${where} ${lang}: placeholder left in "${text}"`);
              // Small constants and the length ladder (1, 10, 100, 1000) are
              // generic sentence furniture, not the answer being stated.
              if (
                step.kind === 'number' &&
                step.answer >= 11 &&
                step.answer !== 100 &&
                step.answer !== 1000 &&
                !visibleNumbers(item, step.prompt).has(step.answer) &&
                statedNumbers(text).has(step.answer)
              )
                violations.push(`${where} ${lang}: states the answer ${step.answer}`);
            }
            setLanguage('vi');
          }
        });
      }
  return violations;
}

const SKILLS = SKILL_CATALOG.filter((s) => s.family !== 'english').map((s) => s.id);
const CHUNK = 34;

describe('wrong-answer feedback sweep (all skills)', () => {
  for (let i = 0; i < SKILLS.length; i += CHUNK) {
    const part = SKILLS.slice(i, i + CHUNK);
    test(`no placeholders, no stated answers: ${part[0]} … ${part[part.length - 1]}`, () => {
      const violations = sweep(part);
      expect(violations.slice(0, 20), `${violations.length} violations`).toEqual([]);
      expect(violations).toEqual([]);
    });
  }
});
