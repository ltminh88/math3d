// The marks of a new question stand nowhere until the next frame places them. Whoever asks whether
// the board stands still (a test about to tap a stone) has to wait for that frame too: on a slow
// machine a tap went to the corner of the screen, where the button that leaves the level is.
import { PerspectiveCamera } from 'three';
import { afterEach, expect, it, vi } from 'vitest';
import { ValleyLabels } from './valley-labels';

const element = () => ({
  className: '',
  dataset: {},
  style: {},
  append: () => {},
  prepend: () => {},
  replaceChildren: () => {},
  setAttribute: () => {},
  addEventListener: () => {},
});

afterEach(() => vi.unstubAllGlobals());

it('the marks stand in place only after a frame has placed them', () => {
  vi.stubGlobal('document', { createElement: element });
  const labels = new ValleyLabels(
    element() as never,
    () => '',
    () => {},
  );
  const camera = new PerspectiveCamera(40, 640 / 360, 0.1, 100);
  labels.setSize(640, 360);
  labels.setRound([], [{ id: 'stone:0', kind: 'point', at: [1, 1], right: true } as never]);
  expect(labels.standing).toBe(false);
  labels.place(camera);
  expect(labels.standing).toBe(true);

  labels.setSize(360, 640);
  expect(labels.standing, 'the screen has been turned').toBe(false);
  labels.place(camera);
  labels.setRound([], []);
  expect(labels.standing, 'another question').toBe(false);
});
