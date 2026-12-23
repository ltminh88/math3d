// A hint speaks of the rows and of the plants in a row, and the child may turn the plot at any
// time: "there are 3 rows of 8" stood over eight rows of three, and "count the plants in a row"
// led to the number that was already given. What a hint says has to hold for the plot on show.
import { Vector3 } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { mulberry32 } from '../../learning/seeded-rng';
import type { LevelContext } from '../shared/level-types';
import type { FieldDiorama } from './field-diorama-builder';
import { createFieldGame } from './field-game';
import type { FieldHud } from './field-hud';
import type { PlantingInput } from './field-planting-input';
import type { ProjectedLabels } from './field-projected-labels';
import { tf } from './field-strings';
import type { GridView } from './planting-grid-view';

/** What hands an answer in: a number from the pad, or the two sums that were chosen. */
const answer = vi.hoisted(() => ({
  number: undefined as ((value: number) => void) | undefined,
  sums: undefined as ((ids: string[]) => void) | undefined,
}));

vi.mock('./field-answer-widgets', () => {
  const ignore = () => {};
  const widget = {
    key: () => false,
    setDisabled: ignore,
    mark: ignore,
    clear: ignore,
    destroy: ignore,
  };
  return {
    mountNumberPad: (_body: unknown, onSubmit: (value: number) => void) => {
      answer.number = onSubmit;
      return widget;
    },
    mountEquationChoices: (_body: unknown, _sums: unknown, onCheck: (ids: string[]) => void) => {
      answer.sums = onCheck;
      return widget;
    },
  };
});
vi.mock('./field-reasoning-round', () => ({ startFieldReasoningRound: () => ({}) }));

const ignore = () => {};
/** Stages: the first plants its plots, the third hides a number, the fourth ends in a puzzle. */
const PLANTED = 1;
const MISSING = 3;
const WITH_PUZZLE = 4;

/** Seeds that hide the rows and the plants in a row of a plot. */
const HIDES_ROWS = 7;
const HIDES_PLANTS_IN_A_ROW = 1;

function play(stage: number, { facts = ['mul:3x8'], seed = HIDES_ROWS } = {}) {
  const shown = { hint: '', beside: [] as string[], announced: [] as string[] };
  let next: (() => void) | undefined;
  const view = {
    animating: false,
    show: ignore,
    setFocus: ignore,
    setRowHighlight: ignore,
    setPlantHint: ignore,
    worldOf: () => new Vector3(),
    rotate: vi.fn(() => Promise.resolve()),
    stopTurn: ignore,
  };
  const hud = {
    body: {},
    speak: ignore,
    resetRound: ignore,
    setPrompt: ignore,
    setFeedback: ignore,
    setHint: (text: string) => {
      shown.hint = text;
    },
    setTools: ignore,
    setNext: (_label: string | null, onClick?: () => void) => {
      next = onClick;
    },
    rewardPop: ignore,
    celebrate: ignore,
  };
  const labels = {
    set: (all: { text: string }[]) => {
      shown.beside = all.map(({ text }) => text);
    },
    place: ignore,
    hide: ignore,
  };
  const ctx = {
    definition: { tables: [3, 4], rounds: facts.length },
    stage,
    learning: {
      stats: () => ({}),
      sessionNo: 1,
      planSession: () => facts,
      record: ignore,
      rng: mulberry32(seed),
    },
    audio: new Proxy({}, { get: () => ignore }),
    announce: (text: string) => shown.announced.push(text),
    reducedMotion: false,
    firstCompletion: false,
    exit: ignore,
  } as unknown as LevelContext;
  const game = createFieldGame({
    ctx,
    view: view as unknown as GridView,
    hud: hud as unknown as FieldHud,
    labels: labels as unknown as ProjectedLabels,
    diorama: { restorePatch: ignore } as unknown as FieldDiorama,
    planting: { enable: ignore, disable: ignore, refresh: ignore } as unknown as PlantingInput,
  });
  game.start();
  if (stage === PLANTED) for (let row = 0; row < 3; row++) game.plantRow(row);
  return {
    game,
    shown,
    view,
    onNext: () => next?.(),
    hints: (rungs: number) => {
      for (let i = 0; i < rungs; i++) game.hint();
    },
  };
}

describe('a hint over a plot that is turned', () => {
  it('tells how many rows there are now, whichever comes first', async () => {
    const turnedLast = play(PLANTED);
    turnedLast.hints(2);
    expect(turnedLast.shown.hint).toBe(tf('hint2', { rows: 3, cols: 8 }));
    await turnedLast.game.rotate();
    expect(turnedLast.shown.hint).toBe(tf('hint2', { rows: 8, cols: 3 }));

    const turnedFirst = play(PLANTED);
    await turnedFirst.game.rotate();
    turnedFirst.hints(2);
    expect(turnedFirst.shown.hint).toBe(tf('hint2', { rows: 8, cols: 3 }));
  });

  it('counts on along the rows as they lie now, beside the plot and in words', async () => {
    const { game, shown, hints } = play(PLANTED);
    hints(3);
    expect(shown.beside).toEqual(['8', '16', '?']);
    await game.rotate();
    expect(shown.beside).toEqual(['3', '6', '9', '12', '15', '18', '21', '?']);
    expect(shown.hint).toBe(tf('hint3', { cols: 3, steps: '3, 6, 9, 12, 15, 18, 21' }));
  });

  it('tells the number of rows that is given and asks for the plants in one', async () => {
    const { game, shown, hints } = play(MISSING);
    // 8 x ? = 24 over three rows of eight: turned, the plot has the eight rows that are given.
    expect(game.status().round.missingFactor).toBe(3);
    hints(2);
    expect(shown.hint).toBe(tf('missingHint2Cols', { cols: 8, total: 24 }));
    await game.rotate();
    expect(shown.hint).toBe(tf('missingHint2Rows', { rows: 8, total: 24 }));
    game.hint();
    expect(shown.hint).toBe(tf('missingHint3Cols'));
    await game.rotate();
    expect(shown.hint).toBe(tf('missingHint3Rows'));
  });

  it('tells the plants in a row that are given and asks for the rows', async () => {
    const { game, shown, hints } = play(MISSING, { seed: HIDES_PLANTS_IN_A_ROW });
    // ? x 3 = 24 over three rows of eight: turned, every row has the three plants that are given.
    expect(game.status().round.missingFactor).toBe(8);
    await game.rotate();
    hints(2);
    expect(shown.hint).toBe(tf('missingHint2Cols', { cols: 3, total: 24 }));
    game.hint();
    expect(shown.hint).toBe(tf('missingHint3Rows'));
    await game.rotate();
    expect(shown.hint).toBe(tf('missingHint3Cols'));
  });

  it('still calls for the turn once the last hint has made it', async () => {
    const { game, shown, hints } = play(PLANTED);
    hints(4);
    await Promise.resolve();
    expect(game.status().grid).toMatchObject({ rows: 8, cols: 3 });
    expect(shown.hint).toBe(tf('hint4', { rows: 3, cols: 8 }));
  });

  it('is not read aloud a second time', async () => {
    const { game, shown, hints } = play(PLANTED);
    hints(2);
    shown.announced.length = 0;
    await game.rotate();
    expect(shown.announced).toEqual([tf('rotated', { rows: 8, cols: 3 })]);
  });

  it('leaves the sum with its answer under the plot once the round is solved', async () => {
    const { game, shown, hints } = play(PLANTED);
    hints(3);
    answer.number?.(24);
    await Promise.resolve();
    // The plot turned by itself, to show that both sums are one and the same.
    expect(game.status()).toMatchObject({ phase: 'solved', grid: { rows: 8, cols: 3 } });
    expect(shown.beside).toEqual(['3 × 8 = 24']);
    expect(shown.hint).toBe(tf('hint3', { cols: 3, steps: '3, 6, 9, 12, 15, 18, 21' }));
  });

  it('follows the plot after the answer had to be shown, too', async () => {
    const { game, shown, hints } = play(PLANTED);
    hints(2);
    for (const wrong of [1, 2, 3]) answer.number?.(wrong);
    expect(game.status().phase).toBe('solved');
    await game.rotate();
    expect(shown.hint).toBe(tf('hint2', { rows: 8, cols: 3 }));
  });

  it('keeps its numbers beside the rows of a square', async () => {
    const { game, shown, hints } = play(PLANTED, { facts: ['mul:3x3'] });
    hints(4);
    await game.rotate();
    expect(shown.beside).toEqual(['3', '6', '?']);
  });

  it('is not opened by the turn', async () => {
    const { game, shown } = play(PLANTED);
    await game.rotate();
    expect(shown.hint).toBe('');
    expect(shown.beside).toEqual(['3 × 8 = ?']);
  });
});

describe('the puzzle that ends a run', () => {
  it('leaves the plot and its label alone when the key for a turn is pressed', async () => {
    // The puzzle takes the place of the last plot.
    const { game, shown, view, onNext } = play(WITH_PUZZLE, { facts: ['mul:3x8', 'mul:4x9'] });
    answer.sums?.(['rc', 'cr']);
    await Promise.resolve();
    expect(game.status().phase).toBe('solved');
    onNext();
    expect(game.status().phase).toBe('reasoning');
    view.rotate.mockClear();
    shown.beside = [];
    await game.rotate();
    expect(view.rotate).not.toHaveBeenCalled();
    expect(shown.beside).toEqual([]);
  });
});
