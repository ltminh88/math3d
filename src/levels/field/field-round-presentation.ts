// How a field round is shown and spoken: the equation pinned under the plot, the
// prompt and speech a round starts with, and the hint rungs applied to the plot.
// The game keeps the round state and decides when each of these runs.
import type { QuestionOutcome } from '../../learning/session-recorder';
import type { LevelContext } from '../shared/level-types';
import type { AnswerWidget } from './field-answer-widgets';
import type { FieldDiorama } from './field-diorama-builder';
import { applyHintPlan, hintPlan, missingHintPlan } from './field-hints';
import type { FieldHud } from './field-hud';
import type { ProjectedLabels } from './field-projected-labels';
import { showRoundResult } from './field-round-feedback';
import * as flow from './field-round-flow';
import { tf, tipWithKeys } from './field-strings';
import type { PlantingGrid } from './planting-grid';
import type { GridView } from './planting-grid-view';

/**
 * The equation label under the plot. It reads the live round and grid through
 * `current`, so a turn of the plot re-shows the swapped factors, and it owns
 * whether the equation is shown at all (equations rounds hide it until solved).
 */
export function createEquationLabel(
  view: GridView,
  labels: ProjectedLabels,
  current: () => { round: flow.FieldRound; grid: PlantingGrid },
) {
  let shown = true;
  return {
    setShown(on: boolean): void {
      shown = on;
    },
    show(suffix: string, solved = false): void {
      const at = view.worldOf('front');
      const { round, grid } = current();
      // A missing-factor round shows its question ("4 × ? = 12" for 3 rows of 4) until it
      // is solved; the round's own factors, not the grid's, so a turn never changes it.
      // Written plants-per-row × rows, the textbook order for "rows of plants".
      const text =
        round.type === 'missing' && !solved
          ? flow.missingEquation(round)
          : `${grid.cols} × ${grid.rows}${suffix}`;
      labels.set(at && shown ? [{ text, at, anchor: 'top' }] : []);
    },
  };
}

/** Prompt, speech and tools for a build round (the caller enables planting after). */
export function presentBuildRound(hud: FieldHud, round: flow.FieldRound, index: number): void {
  const title = tf('buildPrompt', { rows: round.rows, cols: round.cols });
  hud.setPrompt(title, tipWithKeys(tf('buildTip'), 'keysTip'));
  // Round 0 speaks the story intro — but a fresh profile's first round is a build
  // round, and the number pad only mounts once the plot is full (the child waited
  // for the pad, not knowing to plant first). So the first build round's speech
  // says the planting step AND that the pad comes after it.
  hud.speak(index === 0 ? tf('introBuild', { rows: round.rows, cols: round.cols }) : title);
  hud.setTools({ rotate: false, hint: false });
}

/**
 * Opening speech for a round that goes straight to its answer widget: the guide asks what the
 * panel asks. A run opens with the story instead, except over the four sums: on a low phone the
 * panel leaves their question to the guide, so it follows the story in the same breath.
 */
export function presentQuestionRound(hud: FieldHud, round: flow.FieldRound, index: number): void {
  const sums = round.type === 'equations';
  if (index === 0) hud.speak(tf(sums ? 'introEquations' : 'intro'));
  else if (round.type === 'missing')
    hud.speak(tf('missingPrompt', { equation: flow.missingEquation(round) }));
  else hud.speak(tf(sums ? 'equationsPrompt' : 'recallPrompt'));
}

/**
 * Takes the next hint rung and shows it: sound, hint text and plot effects, the
 * plot turn when the rung asks for one, and the hint tool off at the last rung.
 * Returns the round state with the rung taken.
 */
export function showRoundHint(
  parts: {
    ctx: LevelContext;
    view: GridView;
    hud: FieldHud;
    labels: ProjectedLabels;
    rotate: () => Promise<void>;
  },
  state: flow.RoundState,
  grid: PlantingGrid,
): flow.RoundState {
  const { ctx, view, hud, labels } = parts;
  const next = flow.askHint(state);
  const plan =
    next.round.type === 'missing'
      ? missingHintPlan(next.hint.rung, next.round)
      : hintPlan(next.hint.rung, grid, view);
  ctx.audio.hint();
  applyHintPlan(plan, { hud, view, labels, announce: ctx.announce });
  if (plan.rotate) void parts.rotate();
  hud.setTools({ rotate: true, hint: next.hint.rung < 4 });
  return next;
}

/**
 * A settled round on screen: the result panel, the full equation, this round's
 * patch restored, and the spoken line about the plot (square, or about to turn).
 */
export function presentSolvedRound(
  parts: {
    ctx: LevelContext;
    hud: FieldHud;
    diorama: FieldDiorama;
    equation: ReturnType<typeof createEquationLabel>;
  },
  round: flow.FieldRound,
  grid: PlantingGrid,
  outcome: QuestionOutcome,
  widget: AnswerWidget | undefined,
  index: number,
): void {
  const { ctx, hud, diorama, equation } = parts;
  showRoundResult(ctx, hud, widget, round, outcome);
  equation.setShown(true);
  equation.show(` = ${round.total}`, true);
  diorama.restorePatch(index, ctx.reducedMotion);
  const line = round.rows === round.cols ? 'squareLine' : 'rotateLine';
  hud.speak(tf(line, { rows: grid.rows, cols: grid.cols, total: round.total }));
}
