// Camera over the clearing. The cards cover part of the canvas (the panel its right side or its
// bottom, the guide its top or its left side), so the view is shifted into the free area and
// pulled back until the round's friends/baskets fit there. Phase 25a: the zoom factor scales
// that auto-fit distance (0.6×–1.6×); the free-area shift is untouched by zooming.
import { PerspectiveCamera, Vector3 } from 'three';
import { clampZoomFactor } from '../shared/level-zoom';
import type { Subject } from '../shared/room-between-cards';

const FOV = 42;
const TAN_HALF = Math.tan((FOV * Math.PI) / 360);
export const FOREST_TARGET = new Vector3(0, 0, -0.5);
const TARGET = FOREST_TARGET;
const MIN_DISTANCE = 15;

/** From high above every fruit in front of a friend can be counted. */
const PITCH = Math.atan2(0.74, 0.67);
/** In a low room a flatter view shows the friends more than half as large again. */
const LOW_PITCH = (28 * Math.PI) / 180;
/** The view tilts from one to the other between these heights of the free area (CSS px). */
const LOW_ROOM = 160;
const HIGH_ROOM = 260;
/** Under a panel with a hint and a remark on the lowest phones only the flattest view still shows
 *  friends and pile together. It is reached between these heights. */
const FLAT_PITCH = (16 * Math.PI) / 180;
const FLAT_ROOM = 45;
const FLATTER_ROOM = 90;

/** What has to stay in sight, from top to bottom: height and depth of the friends' heads and of
 *  the front of the pile's mat (world units; both reach from side to side of the middle). */
const HEADS = { y: 2, z: -1.85 };
const MAT_FRONT = { y: 0.1, z: 3.85 };
/** Between them on the screen, seen from the flatter side. */
const SPAN = 4.7;
/** The count chips float above the heads (CSS px, with a little air over them). */
const CHIP_PX = 38;
/** The part of the room's height that stays empty below the pile's mat. */
const AIR_BELOW = 0.03;
/** The clearing is never fitted into less than this, however little the cards leave (CSS px). */
const LEAST_HEIGHT = 40;

export interface FreeArea {
  /** Canvas CSS size. */
  width: number;
  height: number;
  /** What the cards cover on each side, CSS px. */
  coverRight: number;
  coverBottom: number;
  coverLeft?: number;
  coverTop?: number;
}

/** How far `value` is on its way from one end to the other (0 to 1). */
const onTheWay = (value: number, from: number, to: number): number =>
  Math.min(1, Math.max(0, (value - from) / (to - from)));

const pitchFor = (roomHeight: number): number =>
  FLAT_PITCH +
  (LOW_PITCH - FLAT_PITCH) * onTheWay(roomHeight, FLAT_ROOM, FLATTER_ROOM) +
  (PITCH - LOW_PITCH) * onTheWay(roomHeight, LOW_ROOM, HIGH_ROOM);

/** How far above the target a point appears, in world units at the target's distance. */
const above = (point: { y: number; z: number }, pitch: number, distance: number): number => {
  const z = point.z - TARGET.z;
  const nearer = point.y * Math.sin(pitch) + z * Math.cos(pitch);
  return ((point.y * Math.cos(pitch) - z * Math.sin(pitch)) * distance) / (distance - nearer);
};

export class ForestCamera {
  readonly camera = new PerspectiveCamera(FOV, 1, 0.5, 120);
  private halfWidth = 5;
  private area: FreeArea = { width: 1, height: 1, coverRight: 0, coverBottom: 0 };
  private zoomFactorValue = 1;

  /** Current zoom factor (1 = the auto-fit distance). */
  get zoomFactor(): number {
    return this.zoomFactorValue;
  }

  /** Scales the auto-fit distance, clamped to 0.6×–1.6×. */
  setZoomFactor(factor: number): void {
    this.zoomFactorValue = clampZoomFactor(factor);
    this.apply();
  }

  /** Back to the auto-fit distance (a new round starts unzoomed). */
  resetZoom(): void {
    this.setZoomFactor(1);
  }

  /** What has to fit into the free area, and what one unit truly gets in a room: the
   *  same fit `apply` makes, chips, air and pitch included. */
  get subject(): Subject {
    const halfWidth = this.halfWidth;
    return {
      width: 2 * halfWidth,
      height: SPAN,
      scaleIn: (roomWidth, roomHeight, canvas) => {
        const w = Math.max(1, canvas.right - canvas.left);
        const h = Math.max(1, canvas.bottom - canvas.top);
        const freeW = Math.max(w * 0.35, roomWidth);
        const freeH = Math.max(LEAST_HEIGHT, (roomHeight - CHIP_PX) * (1 - AIR_BELOW));
        const pitch = pitchFor(freeH);
        const fitWidth = (halfWidth * h) / (TAN_HALF * freeW);
        let distance = Math.max(MIN_DISTANCE, fitWidth);
        for (let i = 0; i < 4; i++) {
          const span = above(HEADS, pitch, distance) - above(MAT_FRONT, pitch, distance);
          distance = Math.max(MIN_DISTANCE, fitWidth, (span * h) / (2 * TAN_HALF * freeH));
        }
        return h / (2 * TAN_HALF * distance);
      },
    };
  }

  /** Half-width (world units) the current round needs on screen. */
  setExtent(halfWidth: number): void {
    this.halfWidth = halfWidth;
    this.apply();
  }

  setArea(area: FreeArea): void {
    this.area = area;
    this.apply();
  }

  private apply(): void {
    const { width, height, coverRight, coverBottom, coverLeft = 0, coverTop = 0 } = this.area;
    const w = Math.max(1, width);
    const h = Math.max(1, height);
    const freeW = Math.max(w * 0.35, w - coverRight - coverLeft);
    const room = h - coverBottom - coverTop - CHIP_PX;
    const freeH = Math.max(LEAST_HEIGHT, room * (1 - AIR_BELOW));
    const pitch = pitchFor(freeH);
    const fitWidth = (this.halfWidth * h) / (TAN_HALF * freeW);
    let distance = Math.max(MIN_DISTANCE, fitWidth);
    // Nearer things look larger, so the height that has to fit depends on the distance itself.
    for (let i = 0; i < 4; i++) {
      const span = above(HEADS, pitch, distance) - above(MAT_FRONT, pitch, distance);
      distance = Math.max(MIN_DISTANCE, fitWidth, (span * h) / (2 * TAN_HALF * freeH));
    }
    const pxPerUnit = h / (2 * TAN_HALF * distance);
    const middle = (above(HEADS, pitch, distance) + above(MAT_FRONT, pitch, distance)) / 2;

    const camera = this.camera;
    camera.aspect = w / h;
    const from = distance * this.zoomFactorValue;
    camera.position.set(
      TARGET.x,
      TARGET.y + Math.sin(pitch) * from,
      TARGET.z + Math.cos(pitch) * from,
    );
    camera.lookAt(TARGET);
    // Shift the picture: the middle of what has to be seen = the middle of the uncovered part.
    const left = Math.min(coverLeft, w - freeW);
    const top = Math.min(coverTop + CHIP_PX, h - freeH);
    const targetX = left + freeW / 2;
    const targetY = top + freeH / 2 + middle * pxPerUnit;
    camera.setViewOffset(w, h, w / 2 - targetX, h / 2 - targetY, w, h);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
}
