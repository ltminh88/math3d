// Cave hint ladder text (pure): 1 encourage, 2 line diagram for word problems or the rule of the
// format (the question stays on screen; restating it pushed most rungs past 79 characters),
// 3 an expression with a "?" result and a lead-in naming its
// role — the step's own calculation, the first calculation of the problem, or a calculation to
// do before judging (true/false) or finishing the perimeter (fence). Which expression, and its
// role on each step, is cave-hint-expression.ts. No rung shows the step's result.
import type { GeoItem } from '../../geometry/geo-scene-types';
import { renderGeometryPrompt } from '../../geometry/geometry-strings';
import { renderMeasurementPrompt } from '../../measurement/measurement-strings';
import { renderPrompt } from '../../reasoning/reasoning-strings';
import type { PromptRef } from '../../reasoning/reasoning-types';
import type { CaveChamber, CaveFamily } from './cave-chamber-formats';
import { hintExpression } from './cave-hint-expression';
import type { CaveStrings } from './cave-strings';

type Render = (prompt: PromptRef) => string;

export function renderOf(family: CaveFamily): Render {
  if (family === 'geometry') return renderGeometryPrompt;
  return family === 'measurement' ? renderMeasurementPrompt : renderPrompt;
}

/** The expression rung 3 shows on this step ("a × n"), or null when it has none:
 * on a fallback step rung 3 shows the rung-2 rule, so no expression is shown. */
export function firstStepExpression(chamber: CaveChamber, stepIndex = 0): string | null {
  const shown = hintExpression(chamber, stepIndex);
  return shown && !shown.fallback ? shown.expr : null;
}

const FIX_STEPS: ReadonlySet<string> = new Set(['fixRem', 'fixMore', 'fixTimes', 'fixEq']);
const STORY_HINTS: Readonly<Record<string, Parameters<CaveStrings>[0]>> = {
  fenceGate: 'hint2FenceGate',
  fenceBedGate: 'hint2FencePath',
  fenceWall: 'hint2FenceWall',
  fenceBedWall: 'hint2FenceWall',
  circleD: 'hint2CircleD',
  circleInSquareS: 'hint2CircleSquare',
  circleInSquareR: 'hint2CircleSquareR',
  circleRow: 'hint2CircleRow',
};
const STEP_HINTS: Readonly<Record<string, Parameters<CaveStrings>[0]>> = {
  askCutArea: 'hint2AreaCut',
  askLeftArea: 'hint2AreaLeft',
  pickUnit: 'hint2AreaUnit',
};

function rungTwo(cs: CaveStrings, chamber: CaveChamber, stepIndex: number): string {
  const id = chamber.skillId;
  const stepKey = chamber.steps[stepIndex]?.prompt.key ?? '';
  switch (chamber.format) {
    case 'word':
      return cs('hint2Word');
    case 'remainder':
      return cs(id === 'div-rem-ceil' ? 'hint2Ceil' : 'hint2Remainder');
    case 'choose-all':
      return cs('hint2ChooseAll');
    case 'tf-explain':
      return cs(FIX_STEPS.has(stepKey) ? 'hint2TfFix' : 'hint2Tf');
    case 'expression':
      return cs(
        chamber.item.story.key.startsWith('exprStory') ? 'hint2ExpressionStory' : 'hint2Expression',
      );
    default: {
      // A cut side of 1 keeps the rectangle rule here: rung 3 states the
      // square rule, and the two rungs must not say the same thing.
      const scene = (chamber.item as GeoItem).scene;
      if (stepKey === 'askCutArea' && scene.kind === 'rect' && scene.cut === 1)
        return cs('hint2Area');
      const byStep = STEP_HINTS[stepKey];
      if (byStep) return cs(byStep);
      const byStory = STORY_HINTS[chamber.item.story.key];
      if (byStory) return cs(byStory);
      if (id === 'meas-wp-fence') return cs('hint2Fence');
      if (id === 'meas-area-rect') return cs('hint2Area');
      if (id === 'geo-radius-diameter') return cs('hint2Circle');
      return cs('hint2Perimeter');
    }
  }
}

/** Hint text for `rung` (1-3) on step `stepIndex` of `chamber`. */
export function caveHintText(
  cs: CaveStrings,
  rung: number,
  chamber: CaveChamber,
  stepIndex: number,
): string {
  if (rung <= 1) return cs('hint1');
  const step = chamber.steps[stepIndex];
  if (rung === 2) return rungTwo(cs, chamber, stepIndex);
  if (step?.kind === 'multi') {
    const wrong = step.options.find((o) => !o.correct);
    return wrong ? cs('hint3Wrong') : cs('hint3Each');
  }
  // Radius from the diameter (KNTT B17: the diameter is two radii, never "half of").
  const story = chamber.item.story;
  if (story.key === 'circleD') return cs('hint3Radius', { d: story.params?.d ?? '' });
  const shown = hintExpression(chamber, stepIndex);
  if (!shown) return cs('hint3Ask');
  if (shown.fallback) {
    // The cut-off square's own calculation would state its area, and the
    // rung-2 rule names the rectangle: rung 3 states the square rule.
    if (step?.prompt.key === 'askCutArea') return cs('hint3SquareArea');
    return rungTwo(cs, chamber, stepIndex);
  }
  const lead = shown.rem
    ? 'hint3StepRem'
    : shown.role === 'own'
      ? 'hint3Step'
      : shown.role === 'first'
        ? 'hint3FirstCalc'
        : 'hint3First';
  return cs(lead, { expr: shown.expr });
}
