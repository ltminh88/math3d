// Hint rungs 2-3 of the written calculations, picked by what the child's step asks (pure): a quick
// way, the expression that fits a story, a missing sign, a comparison. Working a value out keeps
// the order rule (null here). Keys are bare, in the mixed table, except the shared "lookExpr".
import type { PracticeItem } from '../../practice/practice-scene';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import type { ExpressionHintKey } from './expression-hint-strings';

export type ExpressionRungs = readonly [
  look: ExpressionHintKey | 'lookExpr',
  plan: ExpressionHintKey,
];

const LEFT_OVER: ExpressionRungs = ['lookLeftOver', 'planLeftOver'];
const JOIN_AND_SHARE: ExpressionRungs = ['lookJoinShare', 'planJoinShare'];
const PICK_BOUGHT_EATEN: ExpressionRungs = ['lookBoughtEaten', 'planPickBoughtEaten'];
const PICK_JOIN_SHARE: ExpressionRungs = ['lookWhatFirst', 'planPickJoinShare'];
const FILTER: ExpressionRungs = ['lookExpr', 'planFilterEach'];

/** Which expression fits the story: every story has its own order of doing things. */
const PICK_BY_STORY: Readonly<Record<string, ExpressionRungs>> = {
  exprBracketsStoryMul: ['lookWhatFirst', 'planPickOneBox'],
  exprBracketsStoryDiv: ['lookWhatFirst', 'planPickSweetsShared'],
  exprBracketsStorySub: ['lookWhatFirst', 'planPickSweetsGiven'],
  exprBracketsStoryMulSub: ['lookWhatFirst', 'planPickBoxesGiven'],
  exprStoryBox: PICK_BOUGHT_EATEN,
  exprStoryEat: PICK_BOUGHT_EATEN,
  exprStoryShare: PICK_JOIN_SHARE,
  exprStoryShareFriends: PICK_JOIN_SHARE,
};

const BY_QUESTION: Readonly<Record<string, ExpressionRungs>> = {
  askLeftOver: LEFT_OVER,
  askEach: JOIN_AND_SHARE,
  askEachFriend: JOIN_AND_SHARE,
  askCompareExpr: ['lookExpr', 'planCompareSides'],
  askRightWrong: ['lookExpr', 'planCheckYourself'],
  exprFilterGreater: FILTER,
  exprFilterSmaller: FILTER,
};

export function expressionFormHint(item: PracticeItem, stepIndex: number): ExpressionRungs | null {
  const ask = playableSteps(item)[stepIndex]?.prompt.key ?? '';
  const { key: story, params } = item.story;
  switch (ask) {
    case 'askConvenientWay':
      return String(params?.text).includes('+')
        ? ['lookRoundSum', 'planRoundSum']
        : ['lookRoundProduct', 'planRoundProduct'];
    case 'pickExpr':
      return PICK_BY_STORY[story] ?? null;
    case 'askSign':
      return [story === 'chooseSign' ? 'lookSignBySize' : 'lookSignStory', 'planTrySigns'];
    case 'askSignFirst':
    case 'askSignSecond':
      return story === 'chooseSignTwo'
        ? ['lookTwoSigns', 'planTwoSigns']
        : ['lookTwoSignsStory', 'planTwoSignsStory'];
    case 'askPart':
      // In a story the part is one plain multiplication: no order to think about.
      return item.skillId === 'expr-from-story' ? ['lookExpr', 'planCountGroups'] : null;
    default:
      return BY_QUESTION[ask] ?? null;
  }
}
