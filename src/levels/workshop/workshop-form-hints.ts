// Hints for measuring questions that need words of their own (pure). They are looked up before
// the shared rules of workshop-hints.ts: by the question alone, or by "story/question" where the
// story decides what has to be done. Rung 2 is the rule for this very question, rung 3 its next
// partial step. Sentences live in workshop-form-hint-strings.ts and workshop-hint-strings.ts.
import type { PromptRef } from '../../reasoning/reasoning-types';
import { DIAL_HINTS_BY_QUESTION, DIAL_HINTS_BY_STORY } from './workshop-dial-hints';
import type { WorkshopHintItem } from './workshop-hints';

/** The sentences for rung 2 and rung 3; null leaves that rung to the shared rules. */
type Pair = readonly [rule: string | null, step: string | null];

const DEGREES_APART: Pair = ['h2TempDiff', 'h3TempDiff'];
const HOTTEST_TO_COLDEST: Pair = ['h2TempSpread', 'h3TempSpread'];
const BIGGER_DROP: Pair = ['h2TempDrop', 'h3TempDrop'];
const DROPS_APART: Pair = ['h2TempDropGap', 'h3TempDropGap'];

const BY_QUESTION: Readonly<Record<string, Pair>> = {
  askBigger: ['h2AreaCompare', 'h3AreaCompare'],
  askPaperBigger: ['h2PaperCompare', 'h3PaperCompare'],
  askPaperMore: ['h2PaperMore', 'h3PaperMore'],
  askPaperArea: [null, 'h3AreaRect'],
  askCm2Read: ['h2Cm2Read', 'h3Cm2Read'],
  askCm2Write: ['h2Cm2Write', 'h3Cm2Write'],
  askCm2Sum: ['h2Cm2Sum', 'h3Cm2Sum'],
  askCm2Times: ['h2Cm2Times', 'h3Cm2Times'],
  askSideFromPerim: ['h2SideFromPerim', null],
  askPerimBed: ['h2Perim', 'h3Rect'],
  askCmPart: ['h2Ruler', 'h3RulerStart'],
  askMmPart: ['h2Ruler', 'h3RulerMm'],
  askLenChoose: ['h2Ruler', null],
  askPickWeights: ['h2PickWeights', 'h3PickWeights'],
  askPickJugs: ['h2PickJugs', 'h3PickJugs'],
  askGramTotal: ['h2GramTotal', 'h3Plus'],
  askGramTotalSweets: ['h2GramTotal', 'h3Plus'],
  askGramLeft: ['h2SweetsLeft', 'h3SweetsLeft'],
  askMlTotal: ['h2MlTotal', 'h3Plus'],
  askMlDiff: ['h2MlDiff', 'h3Minus'],
  askMlMissing: ['h2MlMissing', 'h3MlMissing'],
  askUnitExprTotal: ['h2GramExpr', 'h3Plus'],
  askUnitExprLeft: ['h2GramExpr', 'h3GramExprLeft'],
  askUnitExprDouble: ['h2MlExpr', 'h3MlExprDouble'],
  askUnitExprSum: ['h2MlExpr', 'h3MlExprSum'],
  askHottest: ['h2TempCompare', 'h3Hottest'],
  askHottestDay: ['h2TempCompare', 'h3Hottest'],
  askColdest: ['h2TempCompare', 'h3Coldest'],
  askTempDiff: DEGREES_APART,
  askTempDiffDay: DEGREES_APART,
  askTempHotColdDiff: HOTTEST_TO_COLDEST,
  askTempDiffDays: HOTTEST_TO_COLDEST,
  askBiggerDrop: BIGGER_DROP,
  askBiggerDropDay: BIGGER_DROP,
  askDropDiff: DROPS_APART,
  askDropDiffDays: DROPS_APART,
  ...DIAL_HINTS_BY_QUESTION,
};

const KG_SIGN: Pair = ['h2KgSign', 'h3KgSign'];
const LITRE_SIGN: Pair = ['h2LSign', 'h3LSign'];

const BY_STORY: Readonly<Record<string, Pair>> = {
  'convertKgToG/askConvert': ['h2KgToG', 'h3KgToG'],
  'convertGToKg/askConvert': ['h2GToKg', 'h3GToKg'],
  'convertKgSplit/askConvert': ['h2KgSplit', 'h3KgSplit'],
  'convertLToMl/askConvert': ['h2LToMl', 'h3LToMl'],
  'convertMlToL/askConvert': ['h2MlToL', 'h3MlToL'],
  'convertLSplit/askConvert': ['h2LSplit', 'h3LSplit'],
  'gramCompareMixed/askCompareSign': KG_SIGN,
  'gramCompareMixedFlip/askCompareSign': KG_SIGN,
  'mlCompareMixed/askCompareSign': LITRE_SIGN,
  'mlCompareMixedFlip/askCompareSign': LITRE_SIGN,
  'estimateKg/askEstimate': ['h2EstimateKg', 'h3EstimateKg'],
  'estimateG/askEstimate': ['h2EstimateG', 'h3EstimateG'],
  'estimateL/askEstimate': ['h2EstimateL', 'h3EstimateL'],
  'estimateMl/askEstimate': ['h2EstimateMl', 'h3EstimateMl'],
  'estimateTemp/askEstimate': ['h2EstimateTemp', 'h3EstimateTemp'],
  // Two sides of the card are unknown, so taking the known ones from the perimeter is not enough.
  'perimCardMissing/askMissing': [null, 'h3CardMissing'],
  'fenceWall/askFence': ['h2FenceWall', null],
  'fenceGate/askFence': ['h2FenceGate', null],
  'fenceBed/askBedEdge': ['h2Perim', 'h3Rect'],
  'fenceBedWall/askBedEdge': ['h2EdgeWall', 'h3EdgeWall'],
  'fenceBedGate/askBedEdge': ['h2EdgeGate', 'h3EdgeGate'],
  // The scene of these two is drawn with a length the child still has to find, so the step is
  // told with the story's own numbers.
  'rectFrameBack/askHalfPerim': [null, 'h3HalfBack'],
  'rectFrameMixed/askPerimRect': [null, 'h3RectMixed'],
  ...DIAL_HINTS_BY_STORY,
};

/** What a rung 3 sentence may name: the story's numbers, or what the ruler or jug shows. */
function shownNumbers(item: WorkshopHintItem, sentence: string): PromptRef['params'] {
  const { scene } = item;
  const story = item.story.params ?? {};
  if (sentence === 'h3Minus') {
    const pair = [Number(story.a), Number(story.b)];
    return { big: Math.max(...pair), small: Math.min(...pair) };
  }
  if (sentence === 'h3RulerStart' && scene.kind === 'ruler')
    return { start: scene.fromMm / 10, u: 'cm' };
  if (sentence === 'h3MlMissing' && scene.kind === 'jug') return { full: scene.capacity };
  return story;
}

/** The hint written for this question, or null when the shared rules cover it. */
export function workshopFormHint(
  item: WorkshopHintItem,
  rung: number,
  question: string,
): PromptRef | null {
  const pair = BY_STORY[`${item.story.key}/${question}`] ?? BY_QUESTION[question];
  const sentence = pair?.[rung === 2 ? 0 : 1];
  if (!sentence) return null;
  return rung === 2 ? { key: sentence } : { key: sentence, params: shownNumbers(item, sentence) };
}
