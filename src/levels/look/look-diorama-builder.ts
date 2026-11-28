// The Look diorama: a sand islet in a lagoon, the striped lighthouse with its flag,
// two low bushes and a plank bridge from the front edge — the same shapes as the world
// islet (look-region-builder), so the child recognises the place. Built like the island
// diorama (two baked meshes: one lit, one unlit glow) so the scene stays at 2 draw calls.
import {
  Color,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  type Object3D,
  Scene,
} from 'three';
import { addLookBush, addLookLighthouse } from '../../world/regions/look-region-builder';
import type { WorldBuildContext } from '../../world/world-build-context';
import { WORLD_LIGHTING } from '../../world/world-lighting-tuning';
import { addBox, addCylinder, addSphere } from '../../world/world-primitives';
import { bakeVertexColoredGeometry } from '../shared/bake-vertex-colored-geometry';

const COLORS = {
  background: 0xdff3f0,
  sea: 0x5cc6d6,
  sand: 0xe8d29a,
  wood: 0xa47c52,
  glint: 0xffd064,
} as const;

function scratchContext(scene: Scene): WorldBuildContext {
  return {
    scene,
    materials: new Map(),
    obstacles: [],
    floaters: [],
    ripples: [],
    windmill: new Group(),
  };
}

function buildIslet(ctx: WorldBuildContext, root: Object3D): void {
  // Lagoon, then the sand islet on top of it.
  addCylinder(ctx, root, 0, -0.05, 0, 9, 9, 0.1, COLORS.sea, 28);
  addCylinder(ctx, root, 0, 0.05, 0, 4.5, 4.5, 0.2, COLORS.sand, 28);
  // Plank bridge from the sand's front edge toward the viewer (the road enters
  // from the south in the world, which is the front here).
  for (let i = 0; i < 4; i++) {
    addBox(ctx, root, 2, 0.16, 4.6 + i * 0.5, 1.2, 0.08, 0.5, COLORS.wood);
  }
  addLookLighthouse(ctx, root, -2.5, -2);
  addLookBush(ctx, root, -3.5, 2.5);
  addLookBush(ctx, root, 3.5, -2);
}

function buildGlow(ctx: WorldBuildContext, root: Object3D): void {
  // The lamp's glint, plus two shore glints like the island's.
  addSphere(ctx, root, -2.5, 4.7, -2, 0.2, COLORS.glint).scale.y = 1.2;
  addSphere(ctx, root, -5.5, 0.1, 3, 0.3, COLORS.glint);
  addSphere(ctx, root, 5.5, 0.1, -3, 0.3, COLORS.glint);
}

function bakedMesh(build: (ctx: WorldBuildContext, root: Object3D) => void, lit: boolean): Mesh {
  const scratch = new Scene();
  build(scratchContext(scratch), scratch);
  const geometry = bakeVertexColoredGeometry(scratch);
  const material = lit
    ? new MeshStandardMaterial({
        vertexColors: true,
        roughness: WORLD_LIGHTING.roughness.primitive,
        metalness: 0,
        flatShading: true,
      })
    : new MeshBasicMaterial({ vertexColors: true });
  return new Mesh(geometry, material);
}

/** Builds the islet, its background colour, fog and the soft daylight into `scene`. */
export function buildLookDiorama(scene: Scene): void {
  scene.background = new Color(COLORS.background);
  scene.fog = new Fog(COLORS.background, 18, 60);
  scene.add(bakedMesh(buildIslet, true), bakedMesh(buildGlow, false));
  scene.add(new HemisphereLight(0xf2f6ff, 0x8a7a5a, 1.1));
  const key = new DirectionalLight(0xfff2d8, 1.2);
  key.position.set(-6, 12, 10);
  scene.add(key, key.target);
}
