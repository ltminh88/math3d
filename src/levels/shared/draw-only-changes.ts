// A still level scene drawn only when it changes. The host asks `wantsRender` every
// frame; here the answer is a fingerprint of everything the draw would show — the
// camera, the background and fog, and every visible thing: where it stands, how it is
// turned and sized, its geometry, its material, its instances, the lights. The same
// fingerprint as last time means the picture on the glass is already this one, so the
// draw is skipped; anything different is drawn and remembered. A hidden thing needs
// only its hidden flag: nothing under it is drawn either.
import {
  type Camera,
  Color,
  Fog,
  FogExp2,
  InstancedMesh,
  Light,
  type Material,
  type Object3D,
  type Scene,
  Texture,
} from 'three';

type Mark = number | string | boolean | null;

interface Painted {
  readonly geometry?: {
    readonly id: number;
    readonly drawRange: { readonly start: number; readonly count: number };
    readonly index: { readonly version: number } | null;
    readonly attributes: Readonly<Record<string, { readonly version: number }>>;
  };
  readonly material?: Material | readonly Material[];
}

function markColour(marks: Mark[], colour: Color | undefined): void {
  marks.push(colour ? colour.r : null, colour ? colour.g : null, colour ? colour.b : null);
}

function markMaterial(marks: Mark[], material: Material): void {
  const painted = material as Material & {
    readonly color?: Color;
    readonly emissive?: Color;
    readonly map?: Texture | null;
    readonly rotation?: number;
  };
  marks.push(material.uuid, material.version, material.opacity, material.visible);
  markColour(marks, painted.color);
  markColour(marks, painted.emissive);
  marks.push(painted.map?.id ?? null, painted.map?.version ?? null, painted.rotation ?? null);
}

function markThing(marks: Mark[], thing: Object3D): void {
  marks.push(thing.id, thing.visible);
  if (!thing.visible) return;
  marks.push(
    thing.position.x,
    thing.position.y,
    thing.position.z,
    thing.quaternion.x,
    thing.quaternion.y,
    thing.quaternion.z,
    thing.quaternion.w,
    thing.scale.x,
    thing.scale.y,
    thing.scale.z,
    thing.renderOrder,
  );
  if (!thing.matrixAutoUpdate) marks.push(...thing.matrix.elements);
  const painted = thing as Painted;
  if (painted.geometry) {
    const geometry = painted.geometry;
    marks.push(geometry.id, geometry.drawRange.start, geometry.drawRange.count);
    marks.push(geometry.index?.version ?? null);
    for (const [name, attribute] of Object.entries(geometry.attributes))
      marks.push(name, attribute.version);
  }
  if (painted.material)
    for (const material of Array.isArray(painted.material) ? painted.material : [painted.material])
      markMaterial(marks, material);
  if (thing instanceof InstancedMesh)
    marks.push(thing.count, thing.instanceMatrix.version, thing.instanceColor?.version ?? null);
  if (thing instanceof Light) {
    marks.push(thing.intensity);
    markColour(marks, thing.color);
    const lamp = thing as Light & {
      readonly distance?: number;
      readonly angle?: number;
      readonly penumbra?: number;
      readonly decay?: number;
      readonly target?: Object3D;
    };
    marks.push(
      lamp.distance ?? null,
      lamp.angle ?? null,
      lamp.penumbra ?? null,
      lamp.decay ?? null,
      lamp.target?.position.x ?? null,
      lamp.target?.position.y ?? null,
      lamp.target?.position.z ?? null,
    );
  }
  for (const child of thing.children) markThing(marks, child);
}

function fingerprint(scene: Scene, camera: Camera): Mark[] {
  const marks: Mark[] = [];
  camera.updateMatrixWorld();
  marks.push(...camera.matrixWorld.elements, ...camera.projectionMatrix.elements);
  if (scene.background instanceof Color) markColour(marks, scene.background);
  else if (scene.background instanceof Texture)
    marks.push(scene.background.id, scene.background.version);
  else marks.push(null, null, null);
  if (scene.fog instanceof Fog) {
    markColour(marks, scene.fog.color);
    marks.push(scene.fog.near, scene.fog.far);
  } else if (scene.fog instanceof FogExp2) {
    markColour(marks, scene.fog.color);
    marks.push(scene.fog.density, null);
  } else marks.push(null, null, null, null, null);
  for (const child of scene.children) markThing(marks, child);
  return marks;
}

/**
 * The `wantsRender` of a level whose scene can stand still: true the first time and
 * whenever the scene or the camera has changed since the last draw, false while the
 * picture on the glass is already the scene as it stands.
 */
export function drawOnlyChanges(scene: Scene, camera: Camera): () => boolean {
  let drawn: Mark[] | null = null;
  return () => {
    const now = fingerprint(scene, camera);
    if (
      drawn !== null &&
      drawn.length === now.length &&
      drawn.every((mark, index) => Object.is(mark, now[index]))
    )
      return false;
    drawn = now;
    return true;
  };
}
