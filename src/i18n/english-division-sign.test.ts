// English mode writes division with ÷ everywhere; Vietnamese keeps : as the book
// does. The swap happens at display time (t() and the legacy translator), item data
// keeps : — so the sweep below renders every grade-3 maths skill in English and
// looks for a " : " still standing between two operands.
import { afterEach, describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import { SKILL_CATALOG } from '../learning/skill-catalog';
import type { SkillTier } from '../learning/skill-tiers';
import { reasoningHint } from '../levels/shared/reasoning-round-hints';
import { itemForSkill } from '../practice/item-for-skill';
import { wordsForSkill } from '../practice/words-for-skill';
import { explainWrongAnswer } from '../practice/wrong-answer-explanation';
import { twa } from '../practice/wrong-answer-strings';
import { playableSteps } from '../reasoning/reasoning-step-answers';
import { applyEnglishDivisionSign } from './english-division-sign';
import { setLanguage } from './i18n';
import { setLegacyLanguage, translateLongText, translateText } from './legacy-translator';

const BETWEEN_OPERANDS = /(?<=[\d□?)\]]) : (?=[\d□?([])/;
// A colon standing on its own is the division sign named alone (a button, a list of
// signs); an English sentence colon always hugs the word before it.
const STANDALONE_COLON = /(^|\s):(?=[\s.,]|$)/;

describe('applyEnglishDivisionSign', () => {
  it('turns division between operands into ÷', () => {
    expect(applyEnglishDivisionSign('12 : 3 = 4')).toBe('12 ÷ 3 = 4');
    expect(applyEnglishDivisionSign('□ : 7 = 0')).toBe('□ ÷ 7 = 0');
    expect(applyEnglishDivisionSign('? : 4 = 9')).toBe('? ÷ 4 = 9');
    expect(applyEnglishDivisionSign('(8 − 2) : 3')).toBe('(8 − 2) ÷ 3');
    expect(applyEnglishDivisionSign('12 : (3 + 1)')).toBe('12 ÷ (3 + 1)');
    expect(applyEnglishDivisionSign('12 : ? = 4')).toBe('12 ÷ ? = 4');
    expect(applyEnglishDivisionSign(':')).toBe('÷');
  });

  it('leaves sentence colons and clock times alone', () => {
    expect(applyEnglishDivisionSign('Remember: work it out')).toBe('Remember: work it out');
    expect(applyEnglishDivisionSign('Try 15 : 5 first')).toBe('Try 15 ÷ 5 first');
    expect(applyEnglishDivisionSign('7:30')).toBe('7:30');
    expect(applyEnglishDivisionSign('groups: 3 rows')).toBe('groups: 3 rows');
  });
});

afterEach(() => {
  setLanguage('vi');
  setLegacyLanguage('vi');
});

describe('the legacy translator in English', () => {
  it('also writes ÷, and Vietnamese is untouched', () => {
    setLegacyLanguage('en');
    expect(translateLongText('12 : 3 = 4. Mình cùng thử lại nhé!')).toContain('12 ÷ 3 = 4');
    expect(translateText(':')).toBe('÷');
    setLegacyLanguage('vi');
    expect(translateLongText('12 : 3 = 4')).toBe('12 : 3 = 4');
    expect(translateText(':')).toBe(':');
  });
});

describe('every grade-3 maths skill in English', () => {
  it('shows no " : " between operands and no lone ":" in question, choices, hints or explanation', () => {
    setLanguage('en');
    const violations: string[] = [];
    for (const { id, family } of SKILL_CATALOG) {
      if (family === 'english') continue;
      const render = wordsForSkill(id);
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 1; seed <= 60; seed++) {
          const item = itemForSkill(id, mulberry32(seed), tier);
          const where = `${id} t${tier} #${seed}`;
          const texts: string[] = [render(item.story)];
          playableSteps(item).forEach((step, i) => {
            texts.push(render(step.prompt));
            if (step.kind === 'choice' || step.kind === 'multi')
              for (const option of step.options) texts.push(render(option.label));
            if (step.kind === 'match') {
              for (const left of step.left) texts.push(render(left));
              for (const right of step.right) texts.push(render(right.label));
            }
            if (step.kind === 'order') for (const tile of step.tiles) texts.push(render(tile));
            texts.push(
              reasoningHint(item, 1, i),
              reasoningHint(item, 2, i),
              reasoningHint(item, 3, i),
            );
            const wrong =
              step.kind === 'choice' || step.kind === 'multi'
                ? step.options.find((o) => !o.correct)?.id
                : step.kind === 'number'
                  ? step.answer + 1
                  : undefined;
            if (wrong !== undefined) {
              const why = explainWrongAnswer({
                skillId: id,
                tier,
                item,
                stepIndex: i,
                answer: wrong,
                missNumber: 1,
              });
              if (why) texts.push(twa(why.key, why.params));
            }
          });
          for (const text of texts)
            if (BETWEEN_OPERANDS.test(text) || STANDALONE_COLON.test(text))
              violations.push(`${where}: ${text}`);
        }
    }
    expect(violations).toEqual([]);
  });
});
