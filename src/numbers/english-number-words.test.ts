// English mode reads grade-3 numbers in English words: the item data keeps the
// Vietnamese reading, the renderer swaps it at display time. Hand table first,
// then the reverse reader over the whole range, then the three skills swept.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { reasoningHint } from '../levels/shared/reasoning-round-hints';
import { explainWrongAnswer } from '../practice/wrong-answer-explanation';
import { twa } from '../practice/wrong-answer-strings';
import { playableSteps } from '../reasoning/reasoning-step-answers';
import { numberItemForSkill } from './number-item-for-skill';
import { numberToEnglishWords } from './number-words-en';
import { numberToVietnameseWords, vietnameseWordsToNumber } from './number-words-vi';
import { renderNumbersPrompt } from './numbers-strings';

const TABLE: ReadonlyArray<readonly [number, string]> = [
  [0, 'zero'],
  [1, 'one'],
  [9, 'nine'],
  [10, 'ten'],
  [11, 'eleven'],
  [15, 'fifteen'],
  [19, 'nineteen'],
  [20, 'twenty'],
  [21, 'twenty-one'],
  [42, 'forty-two'],
  [99, 'ninety-nine'],
  [100, 'one hundred'],
  [101, 'one hundred and one'],
  [105, 'one hundred and five'],
  [110, 'one hundred and ten'],
  [115, 'one hundred and fifteen'],
  [120, 'one hundred and twenty'],
  [200, 'two hundred'],
  [615, 'six hundred and fifteen'],
  [700, 'seven hundred'],
  [999, 'nine hundred and ninety-nine'],
  [1000, 'one thousand'],
  [1001, 'one thousand and one'],
  [1010, 'one thousand and ten'],
  [1100, 'one thousand one hundred'],
  [1111, 'one thousand one hundred and eleven'],
  [2000, 'two thousand'],
  [6015, 'six thousand and fifteen'],
  [10000, 'ten thousand'],
  [10001, 'ten thousand and one'],
  [10100, 'ten thousand one hundred'],
  [11000, 'eleven thousand'],
  [20000, 'twenty thousand'],
  [21000, 'twenty-one thousand'],
  [61234, 'sixty-one thousand two hundred and thirty-four'],
  [70000, 'seventy thousand'],
  [77000, 'seventy-seven thousand'],
  [90009, 'ninety thousand and nine'],
  [99099, 'ninety-nine thousand and ninety-nine'],
  [99999, 'ninety-nine thousand nine hundred and ninety-nine'],
  [100000, 'one hundred thousand'],
];

describe('numberToEnglishWords 0–100 000', () => {
  it('matches the hand-written table', () => {
    expect(TABLE.length).toBeGreaterThanOrEqual(40);
    for (const [n, words] of TABLE) expect(numberToEnglishWords(n), `${n}`).toBe(words);
  });

  it('refuses numbers outside the range', () => {
    expect(() => numberToEnglishWords(-1)).toThrow(RangeError);
    expect(() => numberToEnglishWords(100001)).toThrow(RangeError);
    expect(() => numberToEnglishWords(1.5)).toThrow(RangeError);
  });
});

describe('vietnameseWordsToNumber', () => {
  it('reads back every number 0–100 000', () => {
    for (let n = 0; n <= 100000; n++)
      expect(vietnameseWordsToNumber(numberToVietnameseWords(n)), `${n}`).toBe(n);
  });

  it('gives null for words it cannot read, never throws', () => {
    for (const bad of ['', 'hello', 'mười mươi', 'một nghìn nghìn', 'trăm năm', 'lẻ năm'])
      expect(vietnameseWordsToNumber(bad), bad).toBeNull();
  });
});

const SKILLS = ['num-read-write-1000', 'num-read-write-10000', 'num-read-write-100000'];
const VIETNAMESE_MARKS = /[àáâãèéêìíòóôõùúýăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;

afterEach(() => setLanguage('vi'));

describe('the three read/write skills in English', () => {
  it('shows no Vietnamese reading anywhere; Vietnamese mode is untouched', () => {
    for (const skillId of SKILLS)
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 1; seed <= 300; seed++) {
          const item = numberItemForSkill(skillId, mulberry32(seed), tier);
          const steps = playableSteps(item);
          const where = `${skillId} t${tier} #${seed}`;

          setLanguage('en');
          const english: string[] = [renderNumbersPrompt(item.story)];
          steps.forEach((step, i) => {
            english.push(renderNumbersPrompt(step.prompt));
            if (step.kind === 'choice' || step.kind === 'multi') {
              const labels = step.options.map((o) => renderNumbersPrompt(o.label));
              english.push(...labels);
              expect(new Set(labels).size, `${where} options`).toBe(labels.length);
            }
            english.push(reasoningHint(item, 2, i), reasoningHint(item, 3, i));
            const wrong =
              step.kind === 'choice' || step.kind === 'multi'
                ? step.options.find((o) => !o.correct)?.id
                : step.kind === 'number'
                  ? step.answer + 1
                  : undefined;
            if (wrong !== undefined) {
              const why = explainWrongAnswer({
                skillId,
                tier,
                item,
                stepIndex: i,
                answer: wrong,
                missNumber: 1,
              });
              if (why) english.push(twa(why.key, why.params));
            }
          });
          for (const text of english)
            expect(VIETNAMESE_MARKS.test(text), `${where}: ${text}`).toBe(false);

          setLanguage('vi');
          if (item.story.key === 'readWords')
            expect(renderNumbersPrompt(item.story), where).toBe(
              `Số đọc là “${String(item.story.params?.words)}”.`,
            );
          for (const step of steps)
            if (step.kind === 'choice' || step.kind === 'multi')
              for (const option of step.options)
                if (option.label.key === 'wordsText')
                  expect(renderNumbersPrompt(option.label), where).toBe(
                    String(option.label.params?.w),
                  );
        }
  });
});
