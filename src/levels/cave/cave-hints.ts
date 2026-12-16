// Cave hint ladder text (pure): 1 encourage, 2 line diagram for word problems or the rule of the
// format plus the question restated, 3 an expression with a "?" result and a lead-in naming its
// role — the step's own calculation, the first calculation of the problem, or a calculation to
// do before judging (true/false) or finishing the perimeter (fence). Which expression, and its
// role on each step, is cave-hint-expression.ts. No rung shows the step's result.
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

function rungTwo(cs: CaveStrings, chamber: CaveChamber, ask: string): string {
  const id = chamber.skillId;
  switch (chamber.format) {
    case 'word':
      return cs('hint2Word', { ask });
    case 'remainder':
      return cs(id === 'div-rem-ceil' ? 'hint2Ceil' : 'hint2Remainder', { ask });
    case 'choose-all':
      return cs('hint2ChooseAll');
    case 'tf-explain':
      return cs('hint2Tf', { ask });
    case 'expression':
      return cs('hint2Expression', { ask });
    default:
      if (id === 'meas-wp-fence') return cs('hint2Fence', { ask });
      if (id === 'meas-area-rect') return cs('hint2Area', { ask });
      if (id === 'geo-radius-diameter') return cs('hint2Circle', { ask });
      return cs('hint2Perimeter', { ask });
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
  const render = renderOf(chamber.family);
  const step = chamber.steps[stepIndex];
  const ask = step ? render(step.prompt) : '';
  if (rung === 2) return rungTwo(cs, chamber, ask);
  if (step?.kind === 'multi') {
    const wrong = step.options.find((o) => !o.correct);
    return wrong ? cs('hint3Wrong', { label: render(wrong.label) }) : cs('hint3Each');
  }
  // Radius from the diameter (KNTT B17: the diameter is two radii, never "half of").
  const story = chamber.item.story;
  if (story.key === 'circleD') return cs('hint3Radius', { d: story.params?.d ?? '', ask });
  const shown = hintExpression(chamber, stepIndex);
  if (!shown) return cs('hint3Ask', { ask });
  if (shown.fallback) {
    // The cut-off square's own calculation would state its area, and the
    // rung-2 rule names the rectangle: rung 3 states the square rule.
    if (step?.prompt.key === 'askCutArea') return cs('hint3SquareArea', { ask });
    return rungTwo(cs, chamber, ask);
  }
  const lead = shown.rem
    ? 'hint3StepRem'
    : shown.role === 'own'
      ? 'hint3Step'
      : shown.role === 'first'
        ? 'hint3FirstCalc'
        : 'hint3First';
  return cs(lead, { expr: shown.expr, ask });
}
