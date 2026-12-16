// The plot is spoken as rows of plants ("3 hàng, mỗi hàng 4 cây") and the
// multiplication is written the textbook way: plants in each row taken rows
// times, so 4 × 3 = 12 — never rows × plants-per-row.
import { describe, expect, it, vi } from 'vitest';
import type { QuestionOutcome } from '../../learning/session-recorder';
import type { FieldHud } from './field-hud';
import type { ProjectedLabels } from './field-projected-labels';
import { mountRoundAnswer } from './field-round-answer';
import { showRoundResult } from './field-round-feedback';
import type { FieldRound } from './field-round-flow';
import { createEquationLabel } from './field-round-presentation';
import { tf } from './field-strings';
import { createGrid } from './planting-grid';
import type { GridView } from './planting-grid-view';

vi.mock('./field-answer-widgets', () => ({
  mountNumberPad: () => ({
    key: () => false,
    setDisabled: () => {},
    mark: () => {},
    clear: () => {},
    destroy: () => {},
  }),
  mountEquationChoices: () => ({
    key: () => false,
    setDisabled: () => {},
    mark: () => {},
    clear: () => {},
    destroy: () => {},
  }),
}));

const round = (patch: Partial<FieldRound> = {}): FieldRound => ({
  factKey: 'mul:3x4',
  rows: 3,
  cols: 4,
  total: 12,
  type: 'build',
  shownOrder: [3, 4],
  missingFactor: null,
  options: [],
  ...patch,
});

function labelText(r: FieldRound, suffix = ' = 12', solved = false): string {
  let text = '';
  const view = { worldOf: () => ({}) } as unknown as GridView;
  const labels = {
    set: (pinned: readonly { text: string }[]) => {
      text = pinned[0]?.text ?? '';
    },
  } as unknown as ProjectedLabels;
  createEquationLabel(view, labels, () => ({ round: r, grid: createGrid(r.rows, r.cols) })).show(
    suffix,
    solved,
  );
  return text;
}

function feedbackText(r: FieldRound, correct: boolean): string {
  let text = '';
  const hud = {
    rewardPop: () => {},
    setFeedback: (t: string) => {
      text = t;
    },
    setTools: () => {},
  } as unknown as FieldHud;
  const outcome = { correct, firstTry: correct, usedHint: false } as QuestionOutcome;
  showRoundResult(
    { audio: { correct: () => {} }, announce: () => {} } as never,
    hud,
    undefined,
    r,
    outcome,
  );
  return text;
}

describe('field multiplication order', () => {
  it('3 rows of 4 plants is written 4 × 3 = 12 under the plot', () => {
    expect(labelText(round())).toBe('4 × 3 = 12');
  });

  it('a missing row count asks 4 × ? = 12', () => {
    const r = round({ type: 'missing', missingFactor: 3 });
    expect(labelText(r, '', false)).toBe('4 × ? = 12');
  });

  it('a missing plants-per-row count asks ? × 3 = 12', () => {
    const r = round({ type: 'missing', missingFactor: 4 });
    expect(labelText(r, '', false)).toBe('? × 3 = 12');
  });

  it('the missing-factor prompt asks the same way as the label', () => {
    for (const [missingFactor, equation] of [
      [3, '4 × ? = 12'],
      [4, '? × 3 = 12'],
    ] as const) {
      let prompt = '';
      const hud = {
        body: {},
        setPrompt: (title: string) => {
          prompt = title;
        },
      } as unknown as FieldHud;
      mountRoundAnswer(hud, round({ type: 'missing', missingFactor }), {
        equations: () => {},
        total: () => {},
        missing: () => {},
      });
      expect(prompt).toContain(equation);
    }
  });

  it('correct and revealed lines lead with 4 × 3 = 12', () => {
    expect(feedbackText(round(), true)).toContain('4 × 3 = 12, và 3 × 4 cũng bằng 12');
    expect(feedbackText(round(), false)).toContain('4 × 3 = 12');
  });

  it('a square plot still reads once, 3 × 3 = 9', () => {
    const square = round({ factKey: 'mul:3x3', rows: 3, cols: 3, total: 9 });
    expect(labelText(square, ' = 9')).toBe('3 × 3 = 9');
    expect(feedbackText(square, true).match(/3 × 3/g)).toHaveLength(1);
  });

  it('the turn line names the other order, 3 × 4', () => {
    expect(tf('rotateLine', { rows: 3, cols: 4, total: 12 })).toContain('3 × 4 cũng bằng 12');
  });
});
