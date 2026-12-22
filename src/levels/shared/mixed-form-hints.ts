// Hint rungs 2-3 for the fraction, money, data, unknown and times skills, picked by the
// form of the question the child is on (the story and the step prompt), not by the skill
// name alone: one skill asks several kinds of question. Keys are bare, in the mixed table;
// the caller picks the table.
import type { PracticeItem } from '../../practice/practice-scene';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import type { MixedHintKey } from './mixed-hint-strings';

/** A rung key lives in the mixed table, except the shared lookExpr. */
export type MixedRungs = readonly [look: MixedHintKey | 'lookExpr', plan: MixedHintKey];

const pair = (look: MixedRungs[0], plan: MixedRungs[1]): MixedRungs => [look, plan];

/** The skills this ladder covers; reading and shopping have theirs in read-and-buy-form-hints. */
export const MIXED_HINT_SKILLS: ReadonlySet<string> = new Set([
  'fraction-of-set-circle',
  'fraction-of-set-number',
  'fraction-pick-picture',
  'fraction-shaded',
  'fraction-wp',
  'money-change-back',
  'money-exchange',
  'money-pick-notes',
  'money-recognize',
  'money-total-notes',
  'chance-bag',
  'chance-dice',
  'table-fill-missing',
  'table-max-min',
  'table-sums',
  'tally-count',
  'unknown-add-sub',
  'unknown-add-sub-wp',
  'unknown-mul-div-wp',
  'times-more-vs-times',
  'wp-divide-then-sub',
  'wp-times-then-sub',
]);

const GAP = pair('lookGapTimes', 'planGapTimes');
const GIAM = pair('lookGiamTimes', 'planGiamTimes');
const THEM = pair('lookThemUnits', 'planThemUnits');
const BOT = pair('lookBotUnits', 'planBotUnits');

/** The two moves of a times chain, in story order: first move, then second. */
const CHAINS: Readonly<Record<string, readonly [MixedRungs, MixedRungs]>> = {
  chainGapThem: [GAP, THEM],
  chainGapBot: [GAP, BOT],
  chainGiamThem: [GIAM, THEM],
  chainGiamBot: [GIAM, BOT],
};

/** The place of the unknown in a written equation decides the operation. */
function equationRungs(text: string): MixedRungs {
  if (text.includes('+ ?') || text.startsWith('? +'))
    return pair('lookEqMissingAddend', 'planEqMissingAddend');
  if (text.startsWith('? −')) return pair('lookEqMissingStart', 'planEqMissingStart');
  return pair('lookEqTakeAway', 'planEqTakeAway');
}

/** "At first" asks before a gift, before giving away, or before sharing equally. */
function hadAtFirstRungs(story: string): MixedRungs {
  if (story === 'unknownWpAddFirst') return pair('lookWpHadBeforeMore', 'planWpHadBeforeMore');
  if (story === 'unknownWpDivShare') return pair('lookWpSharedAtFirst', 'planWpSharedAtFirst');
  return pair('lookWpHadBeforeLess', 'planWpHadBeforeLess');
}

export function mixedFormHint(item: PracticeItem, stepIndex: number): MixedRungs | null {
  const step = playableSteps(item)[stepIndex];
  const ask = step?.prompt.key ?? '';
  // The chain verdict compares with the answer given, not with a friend's.
  if (item.skillId === 'mul-chain-operators')
    return ask === 'isNameTrue' ? pair('lookExpr', 'planCheckChain') : null;
  if (!MIXED_HINT_SKILLS.has(item.skillId)) return null;
  const story = item.story.key;
  const divide = item.skillId === 'wp-divide-then-sub';
  switch (ask) {
    case 'askMarked':
    case 'askOnePart':
    case 'askEachFriend':
    case 'askWpRead':
    case 'askWpEat':
    case 'askWpClass':
    case 'askWpPack':
    case 'askWpGive':
      return pair('lookFracUnitPart', 'planDivideEqualParts');
    case 'askLeft':
      return pair('lookFracNotCircled', 'planFracNotCircled');
    case 'askWpLeft':
      return pair('lookFracLeftOver', 'planFracLeftOver');
    case 'askKParts':
      return pair('lookFracKParts', 'planFracKParts');
    case 'askKFriends':
      return pair('lookFracKParts', 'planFracKFriends');
    case 'askShaded':
      return pair('lookFracShaded', 'planFracShaded');
    case 'askRecognize':
      return pair('lookMoneyNoteValue', 'planMoneyNoteValue');
    case 'askTotal':
      return pair('lookMoneyTotalNotes', 'planMoneyTotalNotes');
    case 'askExchange':
      return pair('lookMoneyExchange', 'planMoneyExchange');
    case 'askChangeTotal':
      return pair('lookMoneyChangeTotal', 'planMoneyChangeTotal');
    case 'askChange':
      return pair('lookMoneyChangeBack', 'planMoneyChangeBack');
    case 'askPick':
      return pair('lookMoneyPickNotes', 'planMoneyPickNotes');
    case 'askPickFewest':
      return pair('lookMoneyPickFewest', 'planMoneyPickNotes');
    case 'askMost':
    case 'askMostBooks':
      return pair('lookTableMost', 'planTableMost');
    case 'askLeast':
    case 'askLeastBooks':
      return pair('lookTableLeast', 'planTableLeast');
    case 'askRowSum':
      return pair('lookTableRowSum', 'planTableRowSum');
    case 'askColSum':
      return pair('lookTableColSum', 'planTableColSum');
    case 'askTableSum':
      return pair('lookTableWholeSum', 'planTableWholeSum');
    case 'askFill':
      return pair('lookTableFillCell', 'planTableFillCell');
    case 'askTally':
      return pair('lookTallyMarks', 'planTallyMarks');
    case 'askPart': {
      // The part written in the question is a sum ("6 + 10"): add ones, then tens.
      const text = String(step?.prompt.params?.text ?? '');
      if (text.includes('+')) return pair('lookEqPartFirst', 'planEqPartAdd');
      return pair('lookEqPartFirst', 'planEqPartFirst');
    }
    case 'askUnknown':
      return equationRungs(String(item.story.params?.text ?? ''));
    case 'askGivenMore':
      return pair('lookWpGivenMore', 'planWpGivenMore');
    case 'askGivenAway':
      return pair('lookWpGivenAway', 'planWpGivenAway');
    case 'askHadAtFirst':
      return hadAtFirstRungs(story);
    case 'askBoxesOwned':
      return pair('lookWpBoxesOwned', 'planWpDivideByEach');
    case 'askInEachBox':
      return pair('lookWpInEachBox', 'planWpInEachBox');
    case 'askBoxesFilled':
      return pair('lookWpBoxesFilled', 'planWpDivideByEach');
    case 'askGetWhat':
      return story.startsWith('giam') ? GIAM : GAP;
    case 'askWhoHas':
      return story.startsWith('giam')
        ? pair('lookGiamTimes', 'planWpOtherDivide')
        : pair('lookGapTimes', 'planWpOtherTimes');
    case 'askThemN':
    case 'askThemAgainN':
      return THEM;
    case 'askBotN':
    case 'askBotAgainN':
      return BOT;
    case 'askGapN':
    case 'askGapAgainN':
      return GAP;
    case 'askGiamN':
    case 'askGiamAgainN':
      return GIAM;
    case 'askChainFirst':
      return CHAINS[story]?.[0] ?? null;
    case 'askChainSecond':
      return CHAINS[story]?.[1] ?? null;
    case 'askOther':
    case 'askOtherPacked':
    case 'askOtherChairs':
      return divide
        ? pair('lookWpOtherDivide', 'planWpOtherDivide')
        : pair('lookWpOtherTimes', 'planWpOtherTimes');
    case 'askLeftOverWho':
    case 'askLeftOverChairs':
      return divide
        ? pair('lookWpLeftDivide', 'planWpLeftDivide')
        : pair('lookWpLeftTimes', 'planWpLeftTimes');
    case 'pickExpr':
      return divide
        ? pair('lookWpPickDivideExpr', 'planWpPickDivideExpr')
        : pair('lookWpPickTimesExpr', 'planWpPickTimesExpr');
    default:
      break;
  }
  if (ask.startsWith('word_')) return pair('lookFracPickPicture', 'planFracPickPicture');
  if (ask.startsWith('bagEvent')) return pair('lookChanceCases', 'planChanceBag');
  if (ask.startsWith('pencilEvent')) return pair('lookChanceCases', 'planChanceBag');
  if (ask.startsWith('diceEvent')) return pair('lookChanceCases', 'planChanceDice');
  return null;
}
