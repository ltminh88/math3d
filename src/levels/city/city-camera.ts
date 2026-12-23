// Camera over the street. The cards cover part of the canvas, so the view is shifted into the room
// they leave and pulled back until the round's subject (the street, or the building) fits there
// together with its chips, which are as large on every screen. The zoom factor scales that auto-fit
// distance (0.6×–1.6×); the shift is untouched by zooming.
import { PerspectiveCamera, Vector3 } from 'three';
import { clampZoomFactor } from '../shared/level-zoom';
import type { Margins, Subject } from '../shared/room-between-cards';
import {
  BUILDING_DEPTH,
  BUILDING_Z,
  FACADE_Z,
  HOUSE_SCALE,
  HOUSE_X,
  HOUSE_Z,
  PARCEL_Z,
} from './city-layout';

const FOV = 40;
const TAN_HALF = Math.tan((FOV * Math.PI) / 360);
const DIRECTION = new Vector3(0, 0.5, 1).normalize();
const MIN_DISTANCE = 12;
/** The subject is never fitted into less than this, however little the cards leave (CSS px). */
const LEAST_ROOM = 40;
/** About how far the camera stands on a phone: how large the subject is when a room is chosen. */
const USUAL_DISTANCE = 30;

export interface CityFrame {
  /** Point looked at. */
  readonly target: Vector3;
  /** The outermost points of what must stay visible, right half only: both halves are alike. */
  readonly corners: readonly Vector3[];
  /** Room for the chips around it, CSS px. */
  readonly labels: Margins;
}

export interface FreeArea {
  width: number;
  height: number;
  coverTop: number;
  coverRight: number;
  coverBottom: number;
  coverLeft?: number;
}

/** Half the roof of a street house, which is wider than its walls (world units). */
const ROOF = 2.2 * HOUSE_SCALE;

/** The four houses under their numbers, the parcels and the figures on the road. */
export const STREET_FRAME: CityFrame = {
  target: new Vector3(0, 1.3, 1.6),
  corners: [
    new Vector3(Math.max(...HOUSE_X) + ROOF, 2.5 * HOUSE_SCALE, HOUSE_Z + ROOF),
    new Vector3(0, 3.9, HOUSE_Z + 1),
    new Vector3(0, 0, PARCEL_Z + 0.8),
  ],
  // A number is 37 px high.
  labels: { left: 4, top: 40, right: 4, bottom: 4 },
};

/** Which chips the hints have hung on the building. */
export interface BuildingChips {
  /** The windows counted so far, right of every floor. */
  readonly totals: boolean;
  /** The two parts of a floor, under it. */
  readonly bands: boolean;
}

export function buildingFrame(
  width: number,
  height: number,
  { totals, bands }: BuildingChips = { totals: false, bands: false },
): CityFrame {
  const roof = width / 2 + 0.15;
  // Two columns of totals, or "4 cửa sổ" under the last window of a floor, which is narrower; at
  // the other side "5 windows" under the first five.
  const right = totals ? 72 : bands ? 60 : 8;
  const left = bands ? 26 : 8;
  return {
    target: new Vector3(0, height / 2 + 0.6, 0),
    corners: [
      new Vector3(roof, height, FACADE_Z + 0.15),
      new Vector3(roof, height, BUILDING_Z - BUILDING_DEPTH / 2 - 0.15),
      new Vector3(roof, 0, FACADE_Z + 0.6),
    ],
    labels: { left, top: 6, right, bottom: bands ? 34 : 6 },
  };
}

interface Extent {
  /** Half the width, and how far the subject reaches over and under the point looked at. */
  readonly half: number;
  readonly over: number;
  readonly under: number;
}

/** How large `frame` looks from `distance`, in world units at the point looked at. */
function extentOf({ target, corners }: CityFrame, distance: number): Extent {
  const seen = corners.map((corner) => {
    const [y, z] = [corner.y - target.y, corner.z - target.z];
    const nearer = y * DIRECTION.y + z * DIRECTION.z;
    const larger = distance / (distance - nearer);
    return { x: corner.x * larger, y: (y * DIRECTION.z - z * DIRECTION.y) * larger };
  });
  return {
    half: Math.max(...seen.map(({ x }) => x)),
    over: Math.max(...seen.map(({ y }) => y)),
    under: Math.max(...seen.map(({ y }) => -y)),
  };
}

export class CityCamera {
  readonly camera = new PerspectiveCamera(FOV, 1, 0.5, 150);
  private frame: CityFrame = STREET_FRAME;
  private area: FreeArea = { width: 1, height: 1, coverTop: 0, coverRight: 0, coverBottom: 0 };
  private zoomFactorValue = 1;

  /** Current zoom factor (1 = the auto-fit distance). */
  get zoomFactor(): number {
    return this.zoomFactorValue;
  }

  /** What has to fit into the free area. */
  get subject(): Subject {
    const { half, over, under } = extentOf(this.frame, USUAL_DISTANCE);
    return { width: 2 * half, height: over + under, labels: this.frame.labels };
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

  setFrame(frame: CityFrame): void {
    this.frame = frame;
    this.apply();
  }

  setArea(area: FreeArea): void {
    this.area = area;
    this.apply();
  }

  private apply(): void {
    const { width, height, coverTop, coverRight, coverBottom, coverLeft = 0 } = this.area;
    const { target, labels } = this.frame;
    const w = Math.max(1, width);
    const h = Math.max(1, height);
    const left = coverLeft + labels.left;
    const top = coverTop + labels.top;
    const freeW = Math.max(LEAST_ROOM, w - left - coverRight - labels.right);
    const freeH = Math.max(LEAST_ROOM, h - top - coverBottom - labels.bottom);
    let distance = USUAL_DISTANCE;
    let extent = extentOf(this.frame, distance);
    // Nearer things look larger, so what has to fit depends on the distance itself.
    for (let i = 0; i < 5; i++) {
      const perUnit = Math.min(freeW / (2 * extent.half), freeH / (extent.over + extent.under));
      distance = Math.max(MIN_DISTANCE, h / (2 * TAN_HALF * perUnit));
      extent = extentOf(this.frame, distance);
    }
    const camera = this.camera;
    camera.aspect = w / h;
    camera.position.copy(target).addScaledVector(DIRECTION, distance * this.zoomFactorValue);
    camera.lookAt(target);
    // The middle of what has to be seen = the middle of the free area.
    const perUnit = h / (2 * TAN_HALF * distance);
    const targetX = left + freeW / 2;
    const targetY = top + freeH / 2 + ((extent.over - extent.under) / 2) * perUnit;
    camera.setViewOffset(w, h, w / 2 - targetX, h / 2 - targetY, w, h);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
}
