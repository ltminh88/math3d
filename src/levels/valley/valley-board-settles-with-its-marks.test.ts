// A child who asks for less motion sees a new question at once: the camera and the blocks jump to
// their places. The marks still wait for the next frame, and so has whoever asks whether the board
// stands still.
import { Scene } from 'three';
import { afterEach, expect, it, vi } from 'vitest';
import { geoSolidIdentify } from '../../geometry/solid-generators';
import { mulberry32 } from '../../learning/seeded-rng';
import { FakeElement } from '../shared/level-controller-test-harness';
import { ValleyBoardViews } from './valley-board-views';
import { ValleyCamera } from './valley-camera';
import { layoutFigure } from './valley-figure-layout';
import type { ValleyRound } from './valley-round-flow';

const AREA = { width: 1194, height: 834, coverTop: 124, coverRight: 384, coverBottom: 0 };

afterEach(() => vi.unstubAllGlobals());

it('the board has settled once a frame has placed the marks of its question', () => {
  vi.stubGlobal('document', {
    createElement: () => Object.assign(new FakeElement(), { offsetWidth: 38, offsetHeight: 19 }),
  });
  const camera = new ValleyCamera(true);
  camera.setArea(AREA);
  const board = new ValleyBoardViews(
    new Scene(),
    { prepend: () => {} } as unknown as HTMLElement,
    camera,
    true,
    () => '',
    () => {},
  );
  board.labels.setSize(AREA.width, AREA.height);
  for (const seed of [1, 2]) {
    const item = geoSolidIdentify(mulberry32(seed), 2);
    board.setRound({ kind: 'solids', item, layout: layoutFigure(item) } as unknown as ValleyRound);
    expect([camera.settled, board.solids.settled, board.settled]).toEqual([true, true, false]);
    board.update(1 / 60);
    expect(board.settled).toBe(true);
  }
});
