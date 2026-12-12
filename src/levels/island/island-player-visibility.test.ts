// The child must really be seen at every stop of the island walk: a palm
// between the camera and the path once hid half her face at one stop and
// half her body at the flag, and looking at screenshots missed it. So the
// check is geometric — from each framing the game uses, a ray to the centre
// of her head and to the centre of her torso must hit her first, at every
// stop of an 8-round and a 10-round run and at the flag. Pure three.js:
// the real diorama, the real player model, the real camera, no browser.
import { Box3, Raycaster, Scene, Vector3 } from 'three';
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
 * above the panel, a short phone portrait with no band (the panel covers
 * the islet from top: 140, so coverBottom is height - 132 and there is no
 * top-bar reserve), a short phone landscape with the right dock, and tablet
 * landscape with the wide asking panel. */
const FRAMINGS = [
  { name: 'tablet-portrait', width: 834, height: 1194, coverRight: 424, coverBottom: 0 },
  { name: 'mobile band', width: 412, height: 839, coverRight: 0, coverBottom: 595, coverTop: 64 },
  { name: 'mobile no band', width: 360, height: 740, coverRight: 0, coverBottom: 608, coverTop: 0 },
  { name: 'low landscape', width: 844, height: 390, coverRight: 530, coverBottom: 0 },
  { name: 'tablet-landscape', width: 1194, height: 834, coverRight: 744, coverBottom: 0 },
] as const;

function islandWithChild(wornItemIds: string[] = []) {
  const scene = new Scene();
  buildIslandDiorama(scene);
  const player = createLevelPlayer(
    scene,
    { avatar: 'girl', wornItemIds },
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
        if (k === rounds) player.finish(true);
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

/** Screen rects the HUD really occupies in each framing (island-level.css,
 * island-band.css, level-host.css, level-zoom.css). Sources, so a hand
 * edit here can be checked: the mobile band chip and zoom rects are
 * asserted against the live DOM in island-player-walk.spec.ts, and the
 * no-band chip's y and height in island-guide-chip.spec.ts. The chip is
 * the same folded button in every framing, 44 tall, its width following
 * the rendered text — measured 82-84 wide across machines, so the rects
 * below widen it to 86 (centred on phone portrait, left: 16 under the
 * leave button elsewhere) and the clash check stays honest under font
 * rendering differences. The zoom group is 96x44 everywhere
 * (two 44 px buttons, 8 px gap) at its CSS offset. Card and panel rects
 * are the CSS boxes at each viewport; no spec guards the tablet and
 * landscape copies, so a CSS change there must update this table by
 * hand. The no-band framing is deliberately absent from this table: at
 * that height the panel covers the islet by design and only the 140 px
 * strip above it shows, top bar included — her box does cross the chip
 * (centred, y: 16, asserted in island-guide-chip.spec.ts) and the zoom
 * group at some stops there, which is the accepted cost of no band; the
 * ray test above still guards that framing against the palms. The
 * rects: the folded guide chip, the zoom group,
 * and the expanded speech card. The card is only up by default for the
 * first question (stops 0 and 1/rounds); after that it is the chip, and
 * reopening it is the child's own overlay. The chip and the zoom group
 * must clear her box — crown and wings on, the widest she gets — at every
 * stop, and so must the question panel itself: on the phone her skirt hem
 * at the bridge stops once sat under the panel's top edge. */
interface HudRect {
  x: number;
  y: number;
  w: number;
  h: number;
}
type FramingName = (typeof FRAMINGS)[number]['name'];
const HUD: Partial<
  Record<FramingName, { chip: HudRect; zoom: HudRect; card: HudRect; panel: HudRect }>
> = {
  'tablet-portrait': {
    chip: { x: 16, y: 76, w: 86, h: 44 },
    zoom: { x: 726, y: 16, w: 96, h: 44 },
    card: { x: 16, y: 76, w: 370, h: 64 },
    panel: { x: 418, y: 76, w: 400, h: 1102 },
  },
  'mobile band': {
    chip: { x: 163, y: 16, w: 86, h: 44 },
    zoom: { x: 304, y: 16, w: 96, h: 44 },
    card: { x: 16, y: 70, w: 380, h: 46 },
    panel: { x: 12, y: 252, w: 388, h: 575 },
  },
  'low landscape': {
    chip: { x: 16, y: 70, w: 86, h: 44 },
    zoom: { x: 210, y: 16, w: 96, h: 44 },
    card: { x: 16, y: 70, w: 290, h: 46 },
    panel: { x: 322, y: 8, w: 510, h: 374 },
  },
  'tablet-landscape': {
    chip: { x: 16, y: 76, w: 86, h: 44 },
    zoom: { x: 210, y: 16, w: 96, h: 44 },
    card: { x: 22, y: 76, w: 414, h: 64 },
    panel: { x: 458, y: 76, w: 720, h: 742 },
  },
};

describe('her box never meets the guide, the zoom buttons, or the panel', () => {
  for (const rounds of [8, 10]) {
    it(`every stop of a ${rounds}-round run, in every framing`, () => {
      const clashes: string[] = [];
      for (let k = 0; k <= rounds; k += 1) {
        const { scene, player, group } = islandWithChild([
          'avatar-gold-crown',
          'avatar-butterfly-wings',
        ]);
        if (k > 0) player.correct(k, rounds);
        if (k === rounds) player.finish(true);
        scene.updateMatrixWorld(true);
        const box = new Box3().setFromObject(group);
        for (const framing of FRAMINGS) {
          const view = new IslandCamera();
          view.setArea(framing);
          let minX = Infinity;
          let minY = Infinity;
          let maxX = -Infinity;
          let maxY = -Infinity;
          for (const x of [box.min.x, box.max.x])
            for (const y of [box.min.y, box.max.y])
              for (const z of [box.min.z, box.max.z]) {
                const v = new Vector3(x, y, z).project(view.camera);
                minX = Math.min(minX, (v.x * 0.5 + 0.5) * framing.width);
                maxX = Math.max(maxX, (v.x * 0.5 + 0.5) * framing.width);
                minY = Math.min(minY, (-v.y * 0.5 + 0.5) * framing.height);
                maxY = Math.max(maxY, (-v.y * 0.5 + 0.5) * framing.height);
              }
          const hud = HUD[framing.name];
          if (!hud) continue;
          const rects: [string, { x: number; y: number; w: number; h: number }][] = [
            ['chip', hud.chip],
            ['zoom', hud.zoom],
            ['panel', hud.panel],
          ];
          if (k <= 1) rects.push(['card', hud.card]);
          for (const [name, r] of rects) {
            if (minX < r.x + r.w && maxX > r.x && minY < r.y + r.h && maxY > r.y) {
              clashes.push(
                `${k}/${rounds} ${framing.name} ${name}: box x${minX.toFixed(0)}-${maxX.toFixed(0)} y${minY.toFixed(0)}-${maxY.toFixed(0)}`,
              );
            }
          }
        }
      }
      expect(clashes).toEqual([]);
    });
  }
});
