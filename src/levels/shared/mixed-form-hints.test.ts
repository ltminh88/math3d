// The fraction, money, data, unknown and times skills used to fall back to the neutral
// hint ladder in the practice box. Each form of question now gets its own rule (rung 2)
// and next step (rung 3): no covered skill may show the neutral sentences, no sentence
// may state the answer as a standalone number, and every sentence fits the low landscape
// box (79 characters, both languages).
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { itemForSkill } from '../../practice/item-for-skill';
import type { PracticeItem } from '../../practice/practice-scene';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import { MIXED_HINT_SKILLS, mixedFormHint } from './mixed-form-hints';
import { type MixedHintKey, mixedHintTable, trm } from './mixed-hint-strings';
import { reasoningHint } from './reasoning-round-hints';
import { trr } from './reasoning-round-strings';

const TIERS: readonly SkillTier[] = [1, 2, 3];
const SKILLS = [...MIXED_HINT_SKILLS];

const items = (id: string): PracticeItem[] =>
  TIERS.flatMap((tier) =>
    Array.from({ length: 200 }, (_, seed) => itemForSkill(id, mulberry32(seed + 1), tier)),
  );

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

function expectPair(item: PracticeItem, index: number, look: MixedHintKey, plan: MixedHintKey) {
  expect(
    [2, 3].map((rung) => reasoningHint(item, rung, index)),
    item.skillId,
  ).toEqual([trm(look), trm(plan)]);
}

/** Numbers that would give the step away: its answer, or a correct option's number. */
function answerNumbers(item: PracticeItem, index: number): number[] {
  const step = playableSteps(item)[index];
  if (!step) return [];
  if (step.kind === 'number') return [step.answer];
  if (step.kind === 'choice' || step.kind === 'multi')
    return step.options
      .filter((option) => option.correct)
      .flatMap((option) => Object.values(option.label.params ?? {}))
      .filter((value): value is number => typeof value === 'number');
  return [];
}

/** Fixed-rule sentences that name 1 as part of the rule itself (one part, one note),
 * exempt from the no-answer sweep for that number only. */
const FIXED_RULE_NUMBERS: Readonly<Record<string, readonly number[]>> = {
  lookFracUnitPart: [1],
  lookFracKParts: [1],
  planFracKParts: [1],
  lookFracPickPicture: [1],
  lookMoneyExchange: [1],
  planFracShaded: [1],
  planFracKFriends: [1],
};

afterEach(() => setLanguage('vi'));

describe('fraction, money, data, unknown and times hints', () => {
  it('a unit fraction divides the whole into equal parts first', () => {
    expectPair(
      find('fraction-of-set-circle', 'askMarked'),
      0,
      'lookFracUnitPart',
      'planDivideEqualParts',
    );
    expectPair(
      find('fraction-of-set-number', 'askOnePart'),
      0,
      'lookFracUnitPart',
      'planDivideEqualParts',
    );
    expectPair(
      find('fraction-of-set-number', 'askEachFriend'),
      0,
      'lookFracUnitPart',
      'planDivideEqualParts',
    );
    expectPair(find('fraction-wp', 'askWpEat'), 0, 'lookFracUnitPart', 'planDivideEqualParts');
    expectPair(
      find('fraction-of-set-circle', 'askLeft', undefined, 1),
      1,
      'lookFracNotCircled',
      'planFracNotCircled',
    );
    expectPair(
      find('fraction-wp', 'askWpLeft', undefined, 1),
      1,
      'lookFracLeftOver',
      'planFracLeftOver',
    );
    expectPair(
      find('fraction-of-set-number', 'askKParts', undefined, 1),
      1,
      'lookFracKParts',
      'planFracKParts',
    );
    expectPair(
      find('fraction-of-set-number', 'askKFriends', undefined, 1),
      1,
      'lookFracKParts',
      'planFracKFriends',
    );
  });

  it('fraction pictures need equal parts, one of them shaded', () => {
    const pick = items('fraction-pick-picture')[0] as PracticeItem;
    expectPair(pick, 0, 'lookFracPickPicture', 'planFracPickPicture');
    expectPair(find('fraction-shaded', 'askShaded'), 0, 'lookFracShaded', 'planFracShaded');
  });

  it('money hints name the note, the total, the exchange and the change', () => {
    expectPair(
      find('money-recognize', 'askRecognize'),
      0,
      'lookMoneyNoteValue',
      'planMoneyNoteValue',
    );
    expectPair(
      find('money-total-notes', 'askTotal'),
      0,
      'lookMoneyTotalNotes',
      'planMoneyTotalNotes',
    );
    expectPair(find('money-exchange', 'askExchange'), 0, 'lookMoneyExchange', 'planMoneyExchange');
    expectPair(
      find('money-change-back', 'askChangeTotal'),
      0,
      'lookMoneyChangeTotal',
      'planMoneyChangeTotal',
    );
    expectPair(
      find('money-change-back', 'askChange'),
      0,
      'lookMoneyChangeBack',
      'planMoneyChangeBack',
    );
    expectPair(find('money-pick-notes', 'askPick'), 0, 'lookMoneyPickNotes', 'planMoneyPickNotes');
    expectPair(
      find('money-pick-notes', 'askPickFewest'),
      0,
      'lookMoneyPickFewest',
      'planMoneyPickNotes',
    );
  });

  it('picking the largest note that still fits reaches the target with the fewest notes', () => {
    let checked = 0;
    for (const tier of TIERS)
      for (let seed = 1; seed <= 400; seed++) {
        const item = itemForSkill('money-pick-notes', mulberry32(seed), tier);
        const scene = item.scene as unknown as { notes: { value: number }[] };
        const step = playableSteps(item)[0];
        const target = Number(String(step?.prompt.params?.target ?? '').replace(/[^0-9]/g, ''));
        let left = target;
        let taken = 0;
        for (const value of scene.notes.map((note) => note.value).sort((a, b) => b - a))
          if (value <= left) {
            left -= value;
            taken++;
          }
        const correct =
          step?.kind === 'multi' ? step.options.filter((option) => option.correct).length : 0;
        expect([left, taken], `${target} from ${scene.notes.map((n) => n.value)}`).toEqual([
          0,
          correct,
        ]);
        checked++;
      }
    expect(checked).toBe(1200);
  });

  it('chance hints say how certain, possible and impossible differ', () => {
    expectPair(find('chance-bag', 'bagEventOne'), 0, 'lookChanceCases', 'planChanceBag');
    expectPair(find('chance-bag', 'pencilEventMixed'), 0, 'lookChanceCases', 'planChanceBag');
    expectPair(find('chance-dice', 'diceEventFace'), 0, 'lookChanceCases', 'planChanceDice');
    expectPair(find('chance-dice', 'diceEventAll'), 0, 'lookChanceCases', 'planChanceDice');
  });

  it('table hints point at the row, the column or the whole table', () => {
    expectPair(find('table-max-min', 'askMost'), 0, 'lookTableMost', 'planTableMost');
    expectPair(find('table-max-min', 'askLeastBooks'), 0, 'lookTableLeast', 'planTableLeast');
    expectPair(find('table-sums', 'askRowSum'), 0, 'lookTableRowSum', 'planTableRowSum');
    expectPair(find('table-sums', 'askColSum'), 0, 'lookTableColSum', 'planTableColSum');
    expectPair(find('table-sums', 'askTableSum'), 0, 'lookTableWholeSum', 'planTableWholeSum');
    expectPair(find('table-fill-missing', 'askFill'), 0, 'lookTableFillCell', 'planTableFillCell');
    expectPair(find('tally-count', 'askTally'), 0, 'lookTallyMarks', 'planTallyMarks');
  });

  it('the place of the unknown decides the operation', () => {
    const byShape = (shape: RegExp) =>
      items('unknown-add-sub').find((item) => shape.test(String(item.story.params?.text ?? '')));
    const addend = byShape(/\? \+|\+ \?/);
    const takeAway = byShape(/^[0-9]+ − \?/);
    const start = byShape(/^\? −/);
    if (!addend || !takeAway || !start) throw new Error('equation shapes missing');
    expectPair(addend, 0, 'lookEqMissingAddend', 'planEqMissingAddend');
    expectPair(takeAway, 0, 'lookEqTakeAway', 'planEqTakeAway');
    expectPair(start, 0, 'lookEqMissingStart', 'planEqMissingStart');
    expectPair(find('unknown-add-sub', 'askPart'), 0, 'lookEqPartFirst', 'planEqPartFirst');
    expectPair(
      find('unknown-add-sub', 'askUnknown', undefined, 1),
      1,
      'lookEqMissingStart',
      'planEqMissingStart',
    );
  });

  it('unknown word problems follow what was given, taken or shared', () => {
    expectPair(find('unknown-add-sub-wp', 'askGivenMore'), 0, 'lookWpGivenMore', 'planWpGivenMore');
    expectPair(find('unknown-add-sub-wp', 'askGivenAway'), 0, 'lookWpGivenAway', 'planWpGivenAway');
    expectPair(
      find('unknown-add-sub-wp', 'askHadAtFirst', 'unknownWpAddFirst'),
      0,
      'lookWpHadBeforeMore',
      'planWpHadBeforeMore',
    );
    expectPair(
      find('unknown-add-sub-wp', 'askHadAtFirst', 'unknownWpSubFirst'),
      0,
      'lookWpHadBeforeLess',
      'planWpHadBeforeLess',
    );
    expectPair(
      find('unknown-add-sub-wp', 'askHadAtFirst', 'unknownWpSubPack', 1),
      1,
      'lookWpHadBeforeLess',
      'planWpHadBeforeLess',
    );
    expectPair(
      find('unknown-mul-div-wp', 'askBoxesOwned'),
      0,
      'lookWpBoxesOwned',
      'planWpDivideByEach',
    );
    expectPair(find('unknown-mul-div-wp', 'askInEachBox'), 0, 'lookWpInEachBox', 'planWpInEachBox');
    expectPair(
      find('unknown-mul-div-wp', 'askBoxesFilled'),
      0,
      'lookWpBoxesFilled',
      'planWpDivideByEach',
    );
    expectPair(
      find('unknown-mul-div-wp', 'askHadAtFirst', 'unknownWpDivShare'),
      0,
      'lookWpSharedAtFirst',
      'planWpSharedAtFirst',
    );
  });

  it('times as many is not units more, and times smaller is not units fewer', () => {
    expectPair(
      find('times-more-vs-times', 'askGetWhat', 'gapBare'),
      0,
      'lookGapTimes',
      'planGapTimes',
    );
    expectPair(
      find('times-more-vs-times', 'askGetWhat', 'giamBare'),
      0,
      'lookGiamTimes',
      'planGiamTimes',
    );
    expectPair(
      find('times-more-vs-times', 'askWhoHas', 'gapStory'),
      0,
      'lookGapTimes',
      'planWpOtherTimes',
    );
    expectPair(
      find('times-more-vs-times', 'askWhoHas', 'giamStory'),
      0,
      'lookGiamTimes',
      'planWpOtherDivide',
    );
    expectPair(find('times-more-vs-times', 'askThemN'), 0, 'lookThemUnits', 'planThemUnits');
    expectPair(find('times-more-vs-times', 'askGapN'), 0, 'lookGapTimes', 'planGapTimes');
    expectPair(find('times-more-vs-times', 'askBotN'), 0, 'lookBotUnits', 'planBotUnits');
    expectPair(find('times-more-vs-times', 'askGiamN'), 0, 'lookGiamTimes', 'planGiamTimes');
    expectPair(
      find('times-more-vs-times', 'askChainFirst', 'chainGapThem'),
      0,
      'lookGapTimes',
      'planGapTimes',
    );
    expectPair(
      find('times-more-vs-times', 'askChainSecond', 'chainGapThem', 1),
      1,
      'lookThemUnits',
      'planThemUnits',
    );
    expectPair(
      find('times-more-vs-times', 'askChainFirst', 'chainGiamBot'),
      0,
      'lookGiamTimes',
      'planGiamTimes',
    );
    expectPair(
      find('times-more-vs-times', 'askChainSecond', 'chainGiamBot', 1),
      1,
      'lookBotUnits',
      'planBotUnits',
    );
  });

  it('two-step word problems find the other amount before what is left', () => {
    expectPair(find('wp-divide-then-sub', 'askOther'), 0, 'lookWpOtherDivide', 'planWpOtherDivide');
    expectPair(
      find('wp-divide-then-sub', 'askLeftOverWho', undefined, 1),
      1,
      'lookWpLeftDivide',
      'planWpLeftDivide',
    );
    expectPair(find('wp-times-then-sub', 'askOther'), 0, 'lookWpOtherTimes', 'planWpOtherTimes');
    expectPair(
      find('wp-times-then-sub', 'askLeftOverWho', undefined, 1),
      1,
      'lookWpLeftTimes',
      'planWpLeftTimes',
    );
    expectPair(
      find('wp-divide-then-sub', 'pickExpr'),
      0,
      'lookWpPickDivideExpr',
      'planWpPickDivideExpr',
    );
    expectPair(
      find('wp-times-then-sub', 'pickExpr'),
      0,
      'lookWpPickTimesExpr',
      'planWpPickTimesExpr',
    );
  });

  it('no covered skill still shows the neutral ladder', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      const neutral = [trr('lookAny'), trr('planAny')];
      for (const id of SKILLS)
        for (const item of items(id))
          for (const index of playableSteps(item).keys()) {
            expect(mixedFormHint(item, index), `${id} ${item.story.key}`).not.toBeNull();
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
                const key = mixedFormHint(item, index)?.[rung - 2] ?? '';
                if (FIXED_RULE_NUMBERS[key]?.includes(answer)) continue;
                const text = reasoningHint(item, rung, index);
                expect(text, `${id} ${item.story.key} rung ${rung}`).not.toMatch(
                  new RegExp(`(?<!\\d)${answer}(?!\\d)`),
                );
              }
    }
  });

  it('every sentence fits the low landscape box in both languages', () => {
    for (const table of [mixedHintTable.vi, mixedHintTable.en])
      for (const [key, text] of Object.entries(table))
        expect(text.length, `${key}: ${text}`).toBeLessThanOrEqual(79);
  });
});
