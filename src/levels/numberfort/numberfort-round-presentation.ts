// How a numberfort round is shown: the stage title and guide, the scene picture,
// the step card mounted over it, and the wording of a wrong answer. The controller
// keeps the round state and decides when each of these runs.

import { renderPromptFor } from '../../practice/family-prompt-registry';
import { familyOfSkill } from '../../practice/item-for-skill';
import { type ItemPicture, mountItemPicture } from '../../ui/daily-item-picture';
import { createStepCard, type StepAnswerEvent, type StepCard } from '../../ui/kit/step-card';
import type { LevelContext } from '../shared/level-types';
import { ReasoningRoundFlow } from '../shared/reasoning-round-flow';
import type { ReasoningRoundPlan } from '../shared/reasoning-round-slot';
import { wrongAnswerFeedback } from '../shared/wrong-answer-feedback';
import type { NumberfortPanel } from './numberfort-panel';
import type { NumberfortStrings } from './numberfort-strings';

type NumberfortKey = Parameters<NumberfortStrings>[0];
const STAGE_TEXT: Readonly<Record<number, readonly [NumberfortKey, NumberfortKey]>> = {
  1: ['stageTenThousand', 'guideTenThousand'],
  2: ['stageRoundingRoman', 'guideRoundingRoman'],
  3: ['stageArithmetic10000', 'guideArithmetic10000'],
  4: ['stageHundredThousand', 'guideHundredThousand'],
  5: ['stageMix', 'guideMix'],
};

export interface OpenedNumberfortRound {
  flow: ReasoningRoundFlow;
  card: StepCard;
  /** The scene picture, redrawn as a column sum is answered. */
  picture: ItemPicture;
  /** Spoken by the controller once the new flow and card are in place. */
  announcement: string;
}

/** Shows the round on the panel and builds its flow and step card. */
export function openNumberfortRound(args: {
  ctx: LevelContext;
  cs: NumberfortStrings;
  panel: NumberfortPanel;
  plan: ReasoningRoundPlan;
  index: number;
  total: number;
  previousCard: StepCard | null;
  onAnswer: (event: StepAnswerEvent) => void;
}): OpenedNumberfortRound {
  const { ctx, cs, panel, plan } = args;
  const [title, guide] = STAGE_TEXT[ctx.stage] ??
    STAGE_TEXT[1] ?? ['stageTenThousand', 'guideTenThousand'];
  panel.showRound(args.index, args.total, cs(title), cs(guide));
  if (panel.panel) {
    if (['add-4digit', 'sub-4digit', 'add-5digit', 'sub-5digit'].includes(plan.skillId))
      panel.panel.dataset.columnSum = '';
    else delete panel.panel.dataset.columnSum;
  }
  const flow = new ReasoningRoundFlow(plan, () => performance.now(), ctx.learning.lastRun);
  args.previousCard?.destroy();
  panel.sceneHost.replaceChildren();
  delete panel.sceneHost.dataset.keepsAnswers;
  const picture = mountItemPicture(panel.sceneHost, plan.item);
  const render = renderPromptFor(familyOfSkill(plan.skillId));
  const card = createStepCard(plan.item, {
    onAnswer: args.onAnswer,
    onComplete: () => {},
    render,
    signal: ctx.disposer.signal,
  });
  panel.cardHost.replaceChildren(card.element);
  return { flow, card, picture, announcement: `${cs(title)}. ${render(plan.item.story)}` };
}

/** The sentence shown for a miss: a per-skill explanation, or the generic one. */
export function numberfortWrongText(
  cs: NumberfortStrings,
  plan: ReasoningRoundPlan | undefined,
  event: StepAnswerEvent,
  missNumber: number,
): string {
  return (
    (plan &&
      wrongAnswerFeedback({
        skillId: plan.skillId,
        tier: plan.tier,
        item: plan.item,
        stepIndex: event.stepIndex,
        answer: event.answer,
        missNumber,
      })) ??
    cs('wrong')
  );
}
