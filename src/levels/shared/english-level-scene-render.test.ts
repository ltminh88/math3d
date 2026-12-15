// The shared English scene wires the child's draw-owed flag into the
// session's wantsRender: behind a covering panel a settled scene skips the
// draw, a correct answer draws until the child settles, and a reduced-motion
// teleport draws exactly its landing frame.
import { PerspectiveCamera } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { ISLAND_WALK_PATH } from '../island/island-walk-path';

let onCorrect: ((k: number, n: number) => void) | undefined;
vi.mock('../../ui/english/english-run', () => ({
  startEnglishRun: (opts: { onCorrect?: (k: number, n: number) => void }) => {
    onCorrect = opts.onCorrect;
    return new Promise(() => {});
  },
}));
vi.mock('./level-zoom', () => ({
  attachLevelZoom: () => ({ dispose: () => {} }),
}));

const { createEnglishLevelScene } = await import('./english-level-scene');

const box = (left: number, top: number, right: number, bottom: number) => ({
  left,
  top,
  right,
  bottom,
  width: right - left,
  height: bottom - top,
  x: left,
  y: top,
  toJSON: () => {},
});

function startScene(reducedMotion: boolean) {
  const panelEl = {
    hidden: false,
    classList: { add: () => {}, remove: () => {} },
    getBoundingClientRect: () => box(12, 140, 400, 768),
  };
  const kit = {
    book: { roundsFor: () => 8, stageNames: ['Stage 1'] },
    sceneName: 'test-island',
    buildDiorama: () => {},
    createView: () => ({
      camera: new PerspectiveCamera(),
      update: () => {},
      setArea: () => {},
      setZoomFactor: () => {},
    }),
    strings: () => ({
      intro: () => 'intro',
      zoomIn: 'in',
      zoomOut: 'out',
      stageLine: () => '',
    }),
    createPanel: () => ({
      panel: panelEl,
      runRoot: { replaceChildren: () => {} },
      showStage: () => {},
      say: () => {},
      destroy: () => {},
    }),
    starsForResult: () => 3,
    showCelebration: () => {},
    playerWalk: { path: ISLAND_WALK_PATH, groundY: 0.16, idleFacing: 0.12 },
  };
  const ctx = {
    definition: { stages: 1 },
    stage: 1,
    canvas: { getBoundingClientRect: () => box(0, 0, 412, 780) },
    ui: { dataset: {} },
    learning: {},
    defineStrings: () => () => '',
    announce: () => {},
    disposer: { onDispose: () => {} },
    reducedMotion,
    player: { avatar: 'girl', wornItemIds: [] },
    firstCompletion: false,
    exit: () => {},
    renderer: { info: { render: { calls: 0 } } },
  };
  const session = createEnglishLevelScene(kit as never).start(ctx as never) as {
    wantsRender?: () => boolean;
    update: (dt: number, time: number) => void;
    dispose: () => void;
  };
  if (!session.wantsRender) throw new Error('session has no wantsRender');
  return session;
}

describe('english scene wantsRender wiring', () => {
  it('reduced motion: settled skips, the teleport frame draws once', () => {
    const session = startScene(true);
    expect(session.wantsRender?.()).toBe(false);
    onCorrect?.(1, 8);
    expect(session.wantsRender?.()).toBe(true);
    expect(session.wantsRender?.()).toBe(false);
    session.dispose();
  });

  it('normal motion: draws while the child walks and settles, then skips', () => {
    const session = startScene(false);
    expect(session.wantsRender?.()).toBe(false);
    onCorrect?.(1, 8);
    let draws = 0;
    for (let i = 0; i < 900; i += 1) {
      session.update(1 / 60, i / 60);
      if (!session.wantsRender?.()) break;
      draws += 1;
    }
    // Walking alone ends near 75 frames; settling the legs and turning
    // back to idle facing keeps drawing well past arrival (~142).
    expect(draws).toBeGreaterThan(110);
    expect(session.wantsRender?.()).toBe(false);
    session.dispose();
  });
});
