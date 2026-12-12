// Camera that frames the islet: it looks at the sand between the palms and stays there
// (the island has no chambers to walk between). The answer panel covers the right side
// (wide) or the bottom (narrow), so the view is shifted into the free area and pulled
// back until the islet fits. Phase 25b: the zoom factor scales that auto-fit distance
// (0.6×–1.6×); the free-area shift is untouched by zooming.
import { PerspectiveCamera, Vector3 } from 'three';
import { clampZoomFactor } from '../shared/level-zoom';

const FOV = 45;
const DIRECTION = new Vector3(0.12, 0.42, 1).normalize();
const MIN_DISTANCE = 7;
/** World half-extents to keep on screen: the islet and the child walking it.
 * Closer than the old postcard framing (6.5 / 3, which left the child too
 * small to recognise): the lagoon is cropped at the sides, the island and
 * the child read about 1.6x larger. */
const HALF_WIDTH = 5.1;
/** Tall enough that the child's feet stay inside a phone's island band
 * (the strip between the top bar and the question panel); on wider
 * framings the width fit dominates and this never binds. */
const HALF_HEIGHT = 3.4;
const LOOK_Y = 1.2;
/** Extra clearance under the island band (coverTop set): without it the
 * child's skirt hem at the bridge stop sits exactly on the question
 * panel's top edge and the panel clips her feet. */
const BAND_BOTTOM_MARGIN = 24;

export interface FreeArea {
  width: number;
  height: number;
  coverRight: number;
  coverBottom: number;
  /** Top strip already taken (the top bar and the guide chip on a phone). */
  coverTop?: number;
}

export class IslandCamera {
  readonly camera = new PerspectiveCamera(FOV, 1, 0.3, 80);
  private area: FreeArea = { width: 1, height: 1, coverRight: 0, coverBottom: 0 };
  private readonly at = new Vector3(0, LOOK_Y, 0);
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

  setArea(area: FreeArea): void {
    this.area = area;
    this.apply();
  }

  update(): void {
    // Fixed framing: the child walks inside it; the hook keeps the loop uniform.
  }

  private apply(): void {
    const { width, height, coverRight, coverTop = 0 } = this.area;
    const coverBottom = this.area.coverBottom + (coverTop > 0 ? BAND_BOTTOM_MARGIN : 0);
    const w = Math.max(1, width);
    const h = Math.max(1, height);
    const freeW = Math.max(w * 0.35, w - coverRight);
    const freeH = Math.max(80, h - coverBottom - coverTop);
    const camera = this.camera;
    camera.aspect = w / h;
    const tanHalf = Math.tan((FOV * Math.PI) / 360);
    const fitWidth = HALF_WIDTH / (tanHalf * camera.aspect * (freeW / w));
    const fitHeight = HALF_HEIGHT / (tanHalf * (freeH / h));
    const distance = Math.max(MIN_DISTANCE, fitWidth, fitHeight) * this.zoomFactorValue;
    camera.position.copy(this.at).addScaledVector(DIRECTION, distance);
    camera.lookAt(this.at);
    camera.setViewOffset(w, h, (w - freeW) / 2, (coverBottom - coverTop) / 2, w, h);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
}
