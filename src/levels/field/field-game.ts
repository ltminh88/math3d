// Field level round lifecycle: build/equations/recall rounds over the planned facts (the last one
// may be the reasoning round), answers and hints through the pure round flow, rewards via
// learning.record (scoring.ts), one restored patch per round, and the celebration.
import type { AnswerWidget } from './field-answer-widgets';
import type { FieldGameParts, FieldPhase } from './field-game-types';
import { startFieldReasoningRound } from './field-reasoning-round';
import { mountRoundAnswer } from './field-round-answer';
import { showFieldCelebration } from './field-round-feedback';
import * as flow from './field-round-flow';
import {
  createEquationLabel,
  presentBuildRound,
  presentQuestionRound,
  presentSolvedRound,
  showRoundHint,
} from './field-round-presentation';
import { createRunTally } from './field-run-tally';
import { planFieldRun } from './field-stage-plan';
import { tf } from './field-strings';
import * as model from './planting-grid';

export type { FieldGameParts, FieldPhase };

export function createFieldGame({ ctx, view, hud, labels, diorama, planting }: FieldGameParts) {
  const { learning, audio, definition } = ctx;
  const run = planFieldRun(learning, definition, ctx.stage);
  const rounds = run.rounds;
  if (rounds.length === 0) throw new Error('Field level: the planner returned no facts');
  const tally = createRunTally();
  let index = 0;
  let phase: FieldPhase = 'planting';
  let plantHint = false;
  let state = flow.startRound(rounds[0] as flow.FieldRound);
  let grid = model.createGrid(1, 1);
  let focus: model.GridCell | null = null;
  let widget: AnswerWidget | undefined;
  /** The sentence on show, so opening a hint can cut its spent offer of the hint button. */
  let feedback = '';
  let startedAt = performance.now();
  /** Bumped when a round starts or the run ends: a plot turn begun before then is stale. */
  let serial = 0;

  const equation = createEquationLabel(view, labels, () => ({ round: state.round, grid }));
  const setFocus = (cell: model.GridCell | null) => {
    focus = cell;
    view.setFocus(cell);
  };
  /** The planting hint (R151) lives in the view; the game owns when it is on. */
  const setPlantHint = (on: boolean) => {
    plantHint = on;
    view.setPlantHint(on);
  };
  const clearFocus = () => setFocus(null);
  const dropWidget = () => {
    widget?.destroy();
    widget = undefined;
  };
  const showGrid = (next: model.PlantingGrid) => {
    grid = next;
    view.show(grid);
    planting.refresh();
  };

  function beginRound(i: number): void {
    index = i;
    serial += 1;
    view.stopTurn(); // a turn of the previous plot ends here, never on the new one (QA M-1)
    labels.hide(false);
    const round = rounds[i] as flow.FieldRound;
    state = flow.startRound(round);
    startedAt = performance.now();
    dropWidget();
    clearFocus();
    view.setRowHighlight(false);
    setPlantHint(false); // non-build rounds never carry the hint; build turns it on below
    hud.resetRound(i, run.total);
    const [a, b] = round.type === 'recall' ? round.shownOrder : [round.rows, round.cols];
    showGrid(model.createGrid(a, b, round.type !== 'build'));
    equation.setShown(round.type !== 'equations');
    equation.show(round.type === 'recall' ? ' = ?' : '');
    if (round.type === 'build') {
      phase = 'planting';
      presentBuildRound(hud, round, i);
      planting.enable();
      // R151: empty soil cells pulse until the first planting, on every build round.
      setPlantHint(true);
      return;
    }
    presentQuestionRound(hud, round, i);
    askAnswer();
  }

  function askAnswer(): void {
    phase = 'answer';
    feedback = '';
    hud.setFeedback('', '');
    planting.disable();
    clearFocus();
    setPlantHint(false); // the plot is full; the hint has nothing left to point at
    const round = state.round;
    hud.setTools({ rotate: true, hint: true });
    if (round.type !== 'equations') equation.show(' = ?');
    widget = mountRoundAnswer(hud, round, {
      equations: (ids) => settle(flow.answerEquations(state, ids)),
      total: (value) => settle(flow.answerTotal(state, value)),
      missing: (value) => settle(flow.answerMissing(state, value)),
    });
  }

  function settle(result: { state: flow.RoundState; verdict: flow.Verdict }): void {
    if (phase !== 'answer') return;
    state = result.state;
    if (result.verdict === 'wrong') {
      // The offer of the hint button only stands while no hint is open.
      feedback = tf(state.hint.rung > 0 ? 'wrongUnderHint' : 'wrong');
      hud.setFeedback(feedback, 'gentle');
      widget?.mark(null);
      widget?.setDisabled(false);
      return;
    }
    finishRound(result.verdict === 'correct');
  }

  function finishRound(correct: boolean): void {
    phase = 'solved';
    const outcome = flow.roundOutcome(state, Math.round(performance.now() - startedAt));
    learning.record(outcome);
    tally.add(outcome);
    const { rows, cols } = state.round;
    presentSolvedRound({ ctx, hud, diorama, equation }, state.round, grid, outcome, widget, index);
    const last = index === rounds.length - 1;
    const next = () => (last ? celebrate() : beginRound(index + 1));
    hud.setNext(tf(last && !run.reasoning ? 'finish' : 'next'), next);
    if (correct && rows !== cols) void rotate();
  }

  /** After the plots: the reasoning round on the last patch when planned, then the celebration. */
  function celebrate(): void {
    phase = run.reasoning && phase !== 'reasoning' ? 'reasoning' : 'done';
    serial += 1;
    dropWidget();
    labels.set([]);
    if (phase === 'reasoning' && run.reasoning)
      return void startFieldReasoningRound(ctx, hud, run.reasoning, tally, celebrate);
    for (let i = 0; i < run.total; i++) diorama.restorePatch(i, ctx.reducedMotion);
    showFieldCelebration(ctx, hud, tally);
  }

  async function rotate(): Promise<void> {
    if (view.animating || phase === 'planting' || phase === 'done') return;
    const turnOf = serial;
    labels.hide(true);
    await view.rotate();
    if (turnOf !== serial) return; // a new round started or the run ended while the plot turned
    showGrid(model.rotateGrid(grid));
    labels.hide(false);
    equation.show(phase === 'solved' ? ` = ${state.round.total}` : ' = ?', phase === 'solved');
    ctx.announce(tf('rotated', { rows: grid.rows, cols: grid.cols }));
  }

  function hint(): void {
    if (phase !== 'answer') return;
    state = showRoundHint({ ctx, view, hud, labels, rotate }, state, grid);
    if (feedback === tf('wrong')) {
      feedback = tf('wrongUnderHint');
      hud.setFeedback(feedback, 'gentle');
    }
  }

  function plant(next: model.PlantingGrid): void {
    if (phase !== 'planting' || next === grid) return;
    showGrid(next);
    audio.jump();
    const count = model.plantedCount(grid);
    // R151: the hint stops once planting has started — one planted cell (or row) ends it.
    if (plantHint) setPlantHint(false);
    hud.setFeedback(tf('planted', { count, total: grid.rows * grid.cols }), '');
    if (model.isFull(grid)) askAnswer();
  }

  return {
    /** Live round state (keyboard layer, test hook). */
    status: () => ({
      phase,
      index,
      round: state.round,
      grid,
      focus,
      hintRung: state.hint.rung,
      plantHint,
    }),
    start: () => beginRound(0),
    plantCell: (row: number, col: number) => plant(model.plantCell(grid, row, col)),
    plantRow: (row: number) => plant(model.plantRow(grid, row)),
    setFocus,
    rotate,
    hint,
    widgetKey: (key: string) => widget?.key(key) ?? false,
    dispose: () => widget?.destroy(),
  };
}

export type FieldGame = ReturnType<typeof createFieldGame>;
