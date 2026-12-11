// The child must really be seen at every stop of the island walk: a palm
// between the camera and the path once hid half her face at one stop and
// half her body at the flag, and looking at screenshots missed it. So the
// check is geometric — from each framing the game uses, a ray to the centre
// of her head and to the centre of her torso must hit her first, at every
// stop of an 8-round and a 10-round run and at the flag. Pure three.js:
// the real diorama, the real player model, the real camera, no browser.
import { Raycaster, Scene, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { createLevelPlayer } from '../shared/level-player';
import { stopFor } from '../shared/player-walk-path';
import { IslandCamera } from './island-camera';
import { buildIslandDiorama } from './island-diorama-builder';
import { ISLAND_WALK_PATH } from './island-walk-path';

const GROUND_Y = 0.16;
/** Model centres (characters-girl-model.ts): head sphere, torso box. */
const HEAD_Y = GROUND_Y + 1.67;
const TORSO_Y = GROUND_Y + 0.93;

/** The framings the level really sets (english-level-scene.ts `frame()`):
 * tablet portrait with the side panel, phone portrait with the island band
 * above the panel, and a short phone landscape with the right dock. */
const FRAMINGS = [
  { name: 'tablet-portrait', width: 834, height: 1194, coverRight: 424, coverBottom: 0 },
  { name: 'mobile band', width: 412, height: 839, coverRight: 0, coverBottom: 499 },
  { name: 'low landscape', width: 844, height: 390, coverRight: 530, coverBottom: 0 },
] as const;

function islandWithChild() {
  const scene = new Scene();
  buildIslandDiorama(scene);
  const player = createLevelPlayer(
    scene,
    { avatar: 'girl', wornItemIds: [] },
    { path: ISLAND_WALK_PATH, groundY: GROUND_Y, idleFacing: 0.12 },
    true, // reduced motion: each stop lands at once, facing the tablet
  );
  const group = scene.getObjectByName('level-player');
  if (!group) throw new Error('level player group missing');
  return { scene, player, group };
}

describe('the child is never hidden on the island walk', () => {
  for (const rounds of [8, 10]) {
    it(`every stop of a ${rounds}-round run, and the flag, in every framing`, () => {
      const hidden: string[] = [];
      for (let k = 0; k <= rounds; k += 1) {
        const { scene, player, group } = islandWithChild();
        if (k > 0) player.correct(k, rounds);
        if (k === rounds) player.finish();
        const stop = stopFor(ISLAND_WALK_PATH, k, rounds);
        scene.updateMatrixWorld(true);
        for (const framing of FRAMINGS) {
          const view = new IslandCamera();
          view.setArea(framing);
          // Centres, plus the edges of the face and shoulders: a frond
          // over half her face passes a centre ray and still hides her.
          for (const [part, y, dx] of [
            ['head', HEAD_Y, 0],
            ['face left', HEAD_Y, -0.3],
            ['face right', HEAD_Y, 0.3],
            ['torso', TORSO_Y, 0],
            ['shoulder left', TORSO_Y + 0.25, -0.28],
            ['shoulder right', TORSO_Y + 0.25, 0.28],
          ] as const) {
            const target = new Vector3(stop.x + dx, y, stop.z);
            const from = view.camera.position;
            const ray = new Raycaster(from, target.clone().sub(from).normalize());
            const first = ray.intersectObjects(scene.children, true)[0];
            let node = first?.object;
            let hers = false;
            while (node) {
              if (node === group) hers = true;
              node = node.parent ?? undefined;
            }
            if (!hers) {
              hidden.push(
                `${k}/${rounds} ${framing.name} ${part}: first hit ${first?.object.type ?? 'nothing'} at ${first ? first.distance.toFixed(2) : '-'}`,
              );
            }
          }
        }
      }
      expect(hidden).toEqual([]);
    });
  }
});
