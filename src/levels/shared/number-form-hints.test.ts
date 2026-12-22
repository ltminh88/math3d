// The number and sequence skills used to fall back to the neutral hint ladder in the practice
// box. Each form of question now gets its own rule (rung 2) and next step (rung 3): no covered
// skill may show the neutral sentences, no sentence may state the answer as a standalone
// number, and every sentence fits the low landscape box (79 characters, both languages).
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { itemForSkill } from '../../practice/item-for-skill';
import type { PracticeItem } from '../../practice/practice-scene';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import { NUMBER_HINT_SKILLS, numberFormHint } from './number-form-hints';
import { type NumberHintKey, numberHintTable, trn } from './number-hint-strings';
import { reasoningHint } from './reasoning-round-hints';
import { trr } from './reasoning-round-strings';

const TIERS: readonly SkillTier[] = [1, 2, 3];
const SKILLS = [...NUMBER_HINT_SKILLS];

const items = (id: string): PracticeItem[] =>
  TIERS.flatMap((tier) =>
    Array.from({ length: 200 }, (_, seed) => itemForSkill(id, mulberry32(seed + 1), tier)),
  );

const pairText = (look: NumberHintKey, plan: NumberHintKey): string[] => [trn(look), trn(plan)];

/** First item of `id` whose step `index` asks `prompt` (and whose story is `story`, if given). */
function find(id: string, prompt: string, story?: string, index = 0): PracticeItem {
  const hit = items(id).find(
    (item) =>
      playableSteps(item)[index]?.prompt.key === prompt &&
      (story === undefined || item.story.key === story),
  );
  if (!hit) throw new Error(`${id}: no ${story ?? ''} ${prompt} at step ${index}`);
  return hit;
}

function expectPair(item: PracticeItem, index: number, look: NumberHintKey, plan: NumberHintKey) {
  expect(
    [2, 3].map((rung) => reasoningHint(item, rung, index)),
    item.skillId,
  ).toEqual(pairText(look, plan));
}

/** Numbers that would give the step away: its answer, or a correct option's number. */
function answerNumbers(item: PracticeItem, index: number): number[] {
  const step = playableSteps(item)[index];
  if (!step) return [];
  if (step.kind === 'number') return [step.answer];
  if (step.kind === 'verdict')
    return step.fix && index === playableSteps(item).length - 1 ? [step.fix.answer] : [];
  if (step.kind === 'choice' || step.kind === 'multi')
    return step.options
      .filter((option) => option.correct)
      .flatMap((option) => Object.values(option.label.params ?? {}))
      .filter((value): value is number => typeof value === 'number');
  return [];
}

/** Fixed-rule sentences that name 0 or 1 as part of the rule itself, exempt from the
 * no-answer sweep for that number only. Every other key is checked in full; in
 * particular the general Roman rule is not exempt, because a single I, V or X is
 * routed to its own pair instead. */
const FIXED_RULE_NUMBERS: Readonly<Record<string, readonly number[]>> = {
  lookWriteSmall: [0],
  lookWriteLarge: [0],
  lookNeighborPrev: [1],
  planNeighborPrev: [1],
  lookNeighborNext: [1],
  planNeighborNext: [1],
  lookPagePrev: [1],
  planPagePrev: [1],
  lookPageNext: [1],
  planPageNext: [1],
  lookPageTrio: [1],
  planPageTrio: [1],
  lookConsecutive: [1],
  planTrioNext: [1],
  planSequenceOne: [1],
  lookCardsSmallestZero: [0],
  planCardsSmallestZero: [0],
  planExpandReverse: [0],
  planExpandAdd: [0],
  planRound: [0],
  lookRomanSequence: [1],
  planRomanSeqArabic: [1],
};

afterEach(() => setLanguage('vi'));

describe('number question hints', () => {
  it('reading and writing a number split it into places, then into thousands', () => {
    expectPair(find('num-read-write-1000', 'askReading'), 0, 'lookReadSmall', 'planReadSmall');
    expectPair(
      find('num-read-write-1000', 'askWrite', 'readWords'),
      0,
      'lookWriteSmall',
      'planWriteSmall',
    );
    expectPair(find('num-read-write-10000', 'askReading'), 0, 'lookReadLarge', 'planReadLarge');
    expectPair(
      find('num-read-write-100000', 'askWrite', 'readWords'),
      0,
      'lookWriteLarge',
      'planWriteLarge',
    );
  });

  it('place value counts places from the right and writes one digit per place', () => {
    expectPair(find('num-place-value-1000', 'askDigit'), 0, 'lookDigitPlace', 'planDigitPlace');
    expectPair(
      find('num-place-value-10000', 'askWrite', 'matchParts4'),
      0,
      'lookPartsWrite',
      'planPartsWrite',
    );
    expectPair(find('num-place-value-1000', 'askExpanded'), 0, 'lookExpandSum', 'planExpandSum');
  });

  it('neighbours, consecutive runs and sequences count by one or by their step', () => {
    expectPair(find('num-neighbors-1000', 'askPrev'), 0, 'lookNeighborPrev', 'planNeighborPrev');
    expectPair(
      find('num-neighbors-1000', 'askNext', undefined, 1),
      1,
      'lookNeighborNext',
      'planNeighborNext',
    );
    expectPair(
      find('num-neighbors-1000', 'askMissing', 'neighborsTrio'),
      0,
      'lookConsecutive',
      'planTrioNext',
    );
    expectPair(
      find('num-sequence-1000', 'askMissing', 'sequence'),
      0,
      'lookConsecutive',
      'planSequenceOne',
    );
    expectPair(
      find('num-sequence-1000', 'askMissingLabel', 'sequenceTwoGaps'),
      0,
      'lookConsecutive',
      'planSequenceTwoGaps',
    );
    expectPair(
      find('num-read-write-10000', 'askMissingLabel', 'consecutiveFromFirst'),
      0,
      'lookConsecutive',
      'planConsecutiveFrom',
    );
    expectPair(
      find('num-read-write-10000', 'askMissingLabel', 'consecutiveToLast'),
      0,
      'lookConsecutive',
      'planConsecutiveTo',
    );
    expectPair(
      find('num-read-write-100000', 'askMissing', 'sequenceStepUp'),
      0,
      'lookSequenceStepUp',
      'planSequenceStepUp',
    );
    expectPair(
      find('num-read-write-100000', 'askMissing', 'sequenceStepDown'),
      0,
      'lookSequenceStepDown',
      'planSequenceStepDown',
    );
    expectPair(find('num-read-write-10000', 'askTickLabel'), 0, 'lookTickMarks', 'planTickMarks');
    expectPair(
      find('num-neighbors-1000', 'askPrevPage', 'neighborsPage'),
      0,
      'lookPagePrev',
      'planPagePrev',
    );
    expectPair(
      find('num-neighbors-1000', 'askNextPage', 'neighborsPage', 1),
      1,
      'lookPageNext',
      'planPageNext',
    );
    expectPair(
      find('num-neighbors-1000', 'askMissingPage', 'neighborsPageTrio'),
      0,
      'lookPageTrio',
      'planPageTrio',
    );
  });

  it('comparing counts digits first; a sum is worked out before comparing', () => {
    expectPair(
      find('num-compare-10000', 'askCompare', 'compare'),
      0,
      'lookCompareNumbers',
      'planCompareNumbers',
    );
    expectPair(
      find('num-compare-100000', 'askCompare', 'compareExpr'),
      0,
      'lookCompareSum',
      'planCompareNumbers',
    );
    expectPair(
      find('num-compare-100000', 'askAllDigits'),
      0,
      'lookMissingDigitCompare',
      'planMissingDigitCompare',
    );
  });

  it('ordering picks the extreme of what is left; the last place is what remains', () => {
    expectPair(find('num-order-1000', 'askOrder', 'orderAsc'), 0, 'lookOrderAsc', 'planOrderAsc');
    expectPair(
      find('num-order-10000', 'askOrder', 'orderDesc'),
      0,
      'lookOrderDesc',
      'planOrderDesc',
    );
    expectPair(
      find('num-order-1000', 'askLast', 'orderAsc', 2),
      2,
      'lookOrderAsc',
      'planOrderLast',
    );
    expectPair(find('num-order-100000', 'askMax'), 0, 'lookCompareExtreme', 'planMaxNumber');
    expectPair(find('num-order-100000', 'askMin'), 0, 'lookCompareExtreme', 'planMinNumber');
  });

  it('digit cards put the deciding digit first; zero never leads', () => {
    expectPair(
      find('num-place-value-10000', 'askCardsLargest'),
      0,
      'lookCardsLargest',
      'planCardsLargest',
    );
    expectPair(
      find('num-order-100000', 'askLargest', 'makeMaxMin'),
      0,
      'lookCardsLargest',
      'planCardsLargest',
    );
    const smallest = items('num-place-value-10000').find(
      (item) => playableSteps(item)[1]?.prompt.key === 'askCardsSmallest',
    ) as PracticeItem;
    const hasZero = String(smallest.story.params?.digits).includes('0');
    expectPair(
      smallest,
      1,
      hasZero ? 'lookCardsSmallestZero' : 'lookCardsSmallest',
      hasZero ? 'planCardsSmallestZero' : 'planCardsSmallest',
    );
  });

  it('expanding a number checks every place of the sum', () => {
    expectPair(find('num-expand-100000', 'askExpanded'), 0, 'lookExpandSum', 'planExpandSum');
    expectPair(
      find('num-expand-100000', 'askWrite', 'expandReverse'),
      0,
      'lookExpandReverse',
      'planExpandReverse',
    );
    expectPair(find('num-expand-100000', 'askFill'), 0, 'lookExpandFill', 'planExpandFill');
    expectPair(
      find('num-expand-100000', 'askWhichNumber'),
      0,
      'lookDigitRiddle',
      'planDigitRiddle',
    );
    expectPair(find('num-expand-100000', 'isAnTrue'), 0, 'lookExpandVerdict', 'planExpandVerdict');
    expectPair(
      find('num-expand-100000', 'askSum', undefined, 1),
      1,
      'lookExpandAdd',
      'planExpandAdd',
    );
  });

  it('rounding looks at the digit right of the place; the place is tried against each choice', () => {
    expectPair(find('round-tens', 'askWrite', 'roundAsk'), 0, 'lookRound', 'planRound');
    expectPair(find('round-hundreds', 'askRound', 'roundAsk'), 0, 'lookRound', 'planRound');
    expectPair(find('round-ten-thousands', 'askWrite', 'roundAsk'), 0, 'lookRound', 'planRound');
    expectPair(find('round-which-place', 'askPlace'), 0, 'lookRoundPlace', 'planRoundPlace');
  });

  it('Roman numerals: a smaller letter first takes away, after it adds', () => {
    const readSingle = items('roman-to-number').find((item) =>
      ['I', 'V', 'X'].includes(String(item.story.params?.roman)),
    ) as PracticeItem;
    expectPair(readSingle, 0, 'lookRomanSingle', 'planRomanSingle');
    const readMany = items('roman-to-number').find(
      (item) => String(item.story.params?.roman).length > 1,
    ) as PracticeItem;
    expectPair(readMany, 0, 'lookRoman', 'planRomanRead');
    const writeSingle = items('number-to-roman').find((item) =>
      [1, 5, 10].includes(Number(item.story.params?.n)),
    ) as PracticeItem;
    expectPair(writeSingle, 0, 'lookRomanSingle', 'planRomanSingle');
    const writeMany = items('number-to-roman').find(
      (item) => ![1, 5, 10].includes(Number(item.story.params?.n)),
    ) as PracticeItem;
    expectPair(writeMany, 0, 'lookRoman', 'planRomanWrite');
    expectPair(
      find('roman-sequence', 'askMissingArabic', 'romanSequence'),
      0,
      'lookRomanSequence',
      'planRomanSeqArabic',
    );
    expectPair(
      find('roman-sequence', 'askRoman', 'romanSequence'),
      0,
      'lookRomanSequence',
      'planRomanSeqRoman',
    );
  });

  it('a counting sequence adds or takes away its step; every true sentence is tapped', () => {
    expectPair(find('pattern-add', 'askTerm'), 0, 'lookPatternAdd', 'planPatternAdd');
    expectPair(find('pattern-sub', 'askTerm'), 0, 'lookPatternSub', 'planPatternSub');
    expectPair(find('choose-all-correct', 'pickAllTrue'), 0, 'lookChooseAll', 'planChooseAll');
  });

  it('no covered skill falls back to the neutral ladder, in either language', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      const neutral = [trr('lookAny'), trr('planAny')];
      for (const id of SKILLS)
        for (const item of items(id))
          for (const index of playableSteps(item).keys()) {
            expect(numberFormHint(item, index), `${id} ${item.story.key}`).not.toBeNull();
            for (const rung of [2, 3])
              expect(reasoningHint(item, rung, index), `${id} rung ${rung}`).not.toBe(
                neutral[rung - 2],
              );
          }
    }
  });

  it('no sentence states the answer as a standalone number', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (const id of SKILLS)
        for (const item of items(id))
          for (const index of playableSteps(item).keys())
            for (const answer of answerNumbers(item, index))
              for (const rung of [2, 3]) {
                const key = numberFormHint(item, index)?.[rung - 2] ?? '';
                if (FIXED_RULE_NUMBERS[key]?.includes(answer)) continue;
                const text = reasoningHint(item, rung, index);
                expect(text, `${id} ${item.story.key} rung ${rung}`).not.toMatch(
                  new RegExp(`(?<!\\d)${answer}(?!\\d)`),
                );
              }
    }
  });

  it('no Roman hint states the answer as a number word, one to ten', () => {
    const roman = [
      'I',
      'II',
      'III',
      'IV',
      'V',
      'VI',
      'VII',
      'VIII',
      'IX',
      'X',
      'XI',
      'XII',
      'XIII',
      'XIV',
      'XV',
      'XVI',
      'XVII',
      'XVIII',
      'XIX',
      'XX',
    ];
    const words = {
      vi: ['một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười'],
      en: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'],
    } as const;
    const romanAnswer = (item: PracticeItem): number => {
      if (item.story.key === 'numberToRoman') return Number(item.story.params?.n);
      if (item.story.key === 'romanToNumber') return answerNumbers(item, 0)[0] ?? 0;
      const known = String(item.story.params?.seq)
        .split(', ')
        .map((token) => (token === '?' ? null : roman.indexOf(token) + 1));
      const at = known.indexOf(null);
      let step = 1;
      for (let i = 0; i + 1 < known.length; i++)
        if (known[i] !== null && known[i + 1] !== null)
          step = (known[i + 1] as number) - (known[i] as number);
      const before = known[at - 1];
      return before !== null && before !== undefined
        ? before + step
        : (known[at + 1] as number) - step;
    };
    let checked = 0;
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (const id of ['roman-to-number', 'number-to-roman', 'roman-sequence'])
        for (const item of items(id)) {
          const value = romanAnswer(item);
          if (value < 1 || value > 10) continue;
          const word = words[lang][value - 1] as string;
          for (const rung of [2, 3]) {
            checked++;
            expect(reasoningHint(item, rung, 0), `${lang} ${id} ${value}`).not.toMatch(
              new RegExp(`(?<![\\p{L}])${word}(?![\\p{L}])`, 'iu'),
            );
          }
        }
    }
    expect(checked).toBeGreaterThan(0);
  });

  it('every sentence fits the low landscape box in both languages', () => {
    for (const table of [numberHintTable.vi, numberHintTable.en])
      for (const [key, text] of Object.entries(table))
        expect(text.length, `${key}: ${text}`).toBeLessThanOrEqual(79);
  });
});
