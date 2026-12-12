// The child standing in a level scene, walking its path as the run is
// played: the profile's own model (girl or boy, village size) wearing the
// items it has on, one leg of the path per correct answer, the rest of the
// way when the run ends. The host already renders every frame, so the walk
// is plain arithmetic in the scene's `update(dt)` — no loop of its own, no
// shadow, no new light, and the scene disposer takes the meshes back on
// exit. The level hands its path in, so another book reuses the walk as is.
import { Group, type Material, type Mesh, type Scene } from 'three';
import type { Avatar } from '../../save/save-types';
import { cosmeticById } from '../../shop/cosmetic-catalog';
import { partsMesh } from '../../shop/vertex-color-parts';
import { buildGirlModel } from '../../world/characters-girl-model';
import { buildPlayerModel, PLAYER_ANCHORS } from '../../world/characters-milo-avatar';
import type { WorldBuildContext } from '../../world/world-build-context';
import type { LevelPlayerProfile } from './level-types';
import {
  advanceWalk,
  finishWalk,
  initialWalkProgress,
  pathLength,
  pointAtFraction,
  type WalkPath,
  type WalkProgress,
} from './player-walk-path';

/** What a level hands the walk: its path, the ground the child stands on,
 * and the facing that looks back at the child holding the tablet. */
export interface LevelPlayerWalk {
  readonly path: WalkPath;
  readonly groundY: number;
  readonly idleFacing: number;
}

/** The live walk, as the test hook reads it. */
export interface LevelPlayerState {
  readonly avatar: Avatar;
  readonly x: number;
  readonly z: number;
  readonly fraction: number;
  readonly target: number;
  readonly correct: number;
  readonly walking: boolean;
  /** Cosmetic mesh names really attached to the model (`cosmetic:<id>`). */
  readonly wornMeshes: readonly string[];
  readonly triangles: number;
}

export interface LevelPlayer {
  /** The correct answer `k` of `n` just landed: walk one more leg. */
  correct(k: number, n: number): void;
  /** The run is over: a completed run walks the rest of the way. */
  finish(completed: boolean): void;
  update(dt: number): void;
  state(): LevelPlayerState;
}

/** Village walking pace, in level units a second; a leg is clamped to
 * roughly 1.1-1.4 s for the run lengths the books play (8 and 10), and a
 * long remainder at the end of a run still arrives inside a few seconds. */
const PACE = 2.8;
const speedFor = (units: number, least: number, most: number): number =>
  units / Math.max(least, Math.min(most, units / PACE));

const wrapAngle = (angle: number): number => Math.atan2(Math.sin(angle), Math.cos(angle));

export function createLevelPlayer(
  scene: Scene,
  profile: LevelPlayerProfile,
  walk: LevelPlayerWalk,
  reducedMotion: boolean,
): LevelPlayer {
  const group = new Group();
  group.name = 'level-player';
  const ctx: WorldBuildContext = {
    scene,
    materials: new Map(),
    obstacles: [],
    floaters: [],
    ripples: [],
    windmill: new Group(),
  };
  const parts =
    profile.avatar === 'girl' ? buildGirlModel(ctx, group) : buildPlayerModel(ctx, group);
  // The shop meshes share one material for the whole game; one clone for
  // every worn item keeps the level disposer from disposing the shared
  // one on exit.
  let wornMaterial: Material | null = null;
  for (const id of profile.wornItemIds) {
    const item = cosmeticById(id);
    if (item?.slot !== 'avatar-outfit' || item.anchor === 'ground') continue;
    const mesh = partsMesh(`cosmetic:${item.id}`, item.buildParts());
    wornMaterial ??= (mesh.material as Material).clone();
    mesh.material = wornMaterial;
    mesh.position.set(...PLAYER_ANCHORS[item.anchor]);
    mesh.userData.cosmeticSlot = item.slot;
    group.add(mesh);
  }
  group.traverse((node) => {
    node.castShadow = false;
    node.receiveShadow = false;
  });
  scene.add(group);

  const total = pathLength(walk.path);
  let progress: WalkProgress = initialWalkProgress();
  let fraction = 0;
  let speed = PACE;
  let walkTime = 0;
  group.rotation.y = walk.idleFacing;

  let placedFraction = -1;
  let placedHeading = walk.idleFacing;
  const place = (): number => {
    if (fraction === placedFraction) return placedHeading;
    const point = pointAtFraction(walk.path, fraction);
    group.position.set(point.x, walk.groundY, point.z);
    placedFraction = fraction;
    placedHeading = point.heading;
    return point.heading;
  };
  place();

  const settle = (): void => {
    if (!reducedMotion) return;
    fraction = progress.target;
    place();
    group.rotation.y = walk.idleFacing;
    for (const leg of parts.legs) leg.rotation.x = 0;
  };

  return {
    correct(k, n) {
      while (progress.correct < k) progress = advanceWalk(progress, 'correct', n);
      // A new leg joins a walk still under way: the target simply moves on,
      // so tapping Next early never blocks or teleports the child.
      speed = speedFor(total / Math.max(1, n), 1.1, 3);
      settle();
    },
    finish(completed) {
      progress = finishWalk(progress, completed);
      const left = (progress.target - fraction) * total;
      // The remainder is clamped to at most 2.5 s on purpose, even when
      // no leg was earned: the done card is already up, and a slow lap
      // behind it reads as the game hanging, not as walking.
      if (left > 0) speed = Math.max(speed, speedFor(left, 0.8, 2.5));
      settle();
    },
    update(dt) {
      // Standing still with legs and facing settled: nothing to place,
      // so an idle child costs no per-frame work beyond these checks.
      let legsSettled = true;
      for (const leg of parts.legs) {
        if (Math.abs(leg.rotation.x) >= 0.001) legsSettled = false;
      }
      const settled =
        fraction >= progress.target &&
        fraction === placedFraction &&
        Math.abs(wrapAngle(walk.idleFacing - group.rotation.y)) < 0.001 &&
        legsSettled;
      if (settled) return;
      const walking = fraction < progress.target;
      if (walking) {
        fraction = Math.min(progress.target, fraction + (speed * dt) / total);
        walkTime += dt;
        // The village leg swing, at the village cadence.
        parts.legs.forEach((leg, index) => {
          leg.rotation.x = Math.sin(walkTime * 12 + index * Math.PI) * 0.55;
        });
      } else {
        for (const leg of parts.legs) leg.rotation.x *= Math.max(0, 1 - dt * 10);
      }
      const heading = place();
      const wanted = fraction < progress.target ? heading : walk.idleFacing;
      group.rotation.y += wrapAngle(wanted - group.rotation.y) * Math.min(1, dt * 6);
    },
    state() {
      let triangles = 0;
      group.traverse((node) => {
        const mesh = node as Mesh;
        if (mesh.isMesh) {
          const geometry = mesh.geometry;
          triangles += (geometry.index?.count ?? geometry.getAttribute('position').count) / 3;
        }
      });
      return {
        avatar: profile.avatar,
        x: group.position.x,
        z: group.position.z,
        fraction,
        target: progress.target,
        correct: progress.correct,
        walking: fraction < progress.target,
        wornMeshes: group.children
          .filter((child) => child.name.startsWith('cosmetic:'))
          .map((child) => child.name),
        triangles: Math.round(triangles),
      };
    },
  };
}
