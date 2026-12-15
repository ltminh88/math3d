// On a short phone the asking panel is counted as covering the scene, but
// the island and the child sit in the strip above it: the host must keep
// drawing until the child has settled after a correct answer — the arrival
// frame, the legs settling and the turn back to idle — and must draw the
// frame a reduced-motion teleport lands on. Simulated host loop: update,
// then draw only when the scene wants rendering.
import { Scene } from 'three';
import { describe, expect, it } from 'vitest';
import { ISLAND_WALK_PATH } from '../island/island-walk-path';
import { englishSceneWantsRender } from './english-level-framing';
import { createLevelPlayer, type LevelPlayer } from './level-player';

const covered = {
  panelBox: { left: 12, top: 140, right: 400, bottom: 768 },
  canvasBox: { left: 0, top: 0, right: 412, bottom: 780 },
  panelHidden: false,
  done: false,
  zoomedRecently: false,
};

function hostLoop(player: LevelPlayer) {
  let renders = 0;
  const frame = (): boolean => {
    player.update(1 / 60);
    const want = englishSceneWantsRender({ ...covered, playerActive: player.drawOwed() });
    if (want) {
      renders += 1;
      player.markDrawn();
    }
    return want;
  };
  return { frame, renders: () => renders };
}

const child = (reducedMotion: boolean) =>
  createLevelPlayer(
    new Scene(),
    { avatar: 'girl', wornItemIds: [] },
    { path: ISLAND_WALK_PATH, groundY: 0.16, idleFacing: 0.12 },
    reducedMotion,
  );

describe('the child settles in drawn frames behind a covering panel', () => {
  it('draws the arrival and settling frames after a correct answer, then stops', () => {
    const player = child(false);
    const host = hostLoop(player);
    player.correct(1, 8);
    let framesAfterArrival = 0;
    for (let i = 0; i < 900 && player.drawOwed(); i += 1) {
      const arrived = !player.state().walking;
      if (host.frame() && arrived) framesAfterArrival += 1;
    }
    expect(player.state().fraction).toBe(player.state().target);
    expect(player.drawOwed()).toBe(false);
    // The frame she arrives on and the legs/facing settling are drawn, not
    // frozen mid-step: several drawn frames land after walking ends.
    expect(framesAfterArrival).toBeGreaterThan(1);
    const settled = host.renders();
    expect(host.frame()).toBe(false);
    expect(host.renders()).toBe(settled);
  });

  it('reduced motion: the teleport frame is drawn, once per move', () => {
    const player = child(true);
    const host = hostLoop(player);
    player.correct(1, 8);
    expect(player.state().walking).toBe(false);
    expect(host.frame()).toBe(true);
    expect(host.frame()).toBe(false);
    player.correct(8, 8);
    player.finish(true);
    expect(player.state().fraction).toBe(1);
    expect(host.frame()).toBe(true);
    expect(host.frame()).toBe(false);
    expect(host.renders()).toBe(2);
  });
});
