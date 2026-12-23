// "Press Hint if you need it!" helps a child who has not asked for a hint. Under a hint that is
// already open it sent them back to the button, spent by then after the last rung, and on a
// small phone its second line took room from the picture.
import { describe, expect, it, vi } from 'vitest';
import type { LevelContext } from '../shared/level-types';
import type { FieldDiorama } from './field-diorama-builder';
import { createFieldGame } from './field-game';
import type { FieldHud } from './field-hud';
import type { PlantingInput } from './field-planting-input';
import type { ProjectedLabels } from './field-projected-labels';
import { tf } from './field-strings';
import type { GridView } from './planting-grid-view';

const widgets = vi.hoisted(() => ({
  submit: undefined as ((value: number) => void) | undefined,
}));

vi.mock('./field-answer-widgets', () => {
  const widget = () => ({
    key: () => false,
    setDisabled: () => {},
    mark: () => {},
    clear: () => {},
    destroy: () => {},
  });
  return {
    mountNumberPad: (_body: unknown, onSubmit: (value: number) => void) => {
      widgets.submit = onSubmit;
      return widget();
    },
    mountEquationChoices: () => widget(),
  };
});

const noop = () => {};

function setup() {
  const view = {
    animating: false,
    show: noop,
    setFocus: noop,
    setRowHighlight: noop,
    setPlantHint: noop,
    worldOf: () => null,
    rotate: () => Promise.resolve(),
    stopTurn: noop,
  };
  const hud = {
    body: {},
    feedback: '',
    speak: noop,
    resetRound: noop,
    setPrompt: noop,
    setFeedback(text: string) {
      hud.feedback = text;
    },
    setHint: noop,
    setTools: noop,
    setNext: noop,
    rewardPop: noop,
    celebrate: noop,
  };
  const ctx = {
    definition: { tables: [3], rounds: 1, stages: 6 },
    stage: 1,
    learning: {
      stats: () => ({}),
      sessionNo: 1,
      planSession: () => ['mul:3x6'],
      record: noop,
      rng: () => 0.3,
    },
    audio: new Proxy({}, { get: () => noop }),
    announce: noop,
    reducedMotion: false,
    firstCompletion: true,
    exit: noop,
  } as unknown as LevelContext;
  const game = createFieldGame({
    ctx,
    view: view as unknown as GridView,
    hud: hud as unknown as FieldHud,
    labels: { set: noop, place: noop, hide: noop } as unknown as ProjectedLabels,
    diorama: { restorePatch: noop } as unknown as FieldDiorama,
    planting: { enable: noop, disable: noop, refresh: noop } as unknown as PlantingInput,
  });
  game.start();
  for (let r = 0; r < game.status().grid.rows; r++) game.plantRow(r);
  return { game, hud };
}

describe('field wrong answer under an open hint', () => {
  it('offers the hint button before any hint is open', () => {
    const { hud } = setup();
    widgets.submit?.(17);
    expect(hud.feedback).toBe(tf('wrong'));
  });

  it('drops the offer when a hint opens under the wrong sentence', () => {
    const { game, hud } = setup();
    widgets.submit?.(17);
    game.hint();
    expect(hud.feedback).toBe(tf('wrongUnderHint'));
  });

  it('a wrong answer under an open hint does not offer the button again', () => {
    const { game, hud } = setup();
    game.hint();
    widgets.submit?.(17);
    expect(hud.feedback).toBe(tf('wrongUnderHint'));
  });
});
