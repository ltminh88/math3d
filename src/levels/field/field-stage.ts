// Scene, lights and camera of the field level, tuned like the world (sky horizon colour, fog,
// hemisphere fill + shadow-casting sun). The renderer's global state is never touched: the sky is
// the scene background. The camera frames the plot as large as the canvas area the HUD leaves
// free allows (measured, so phone cells stay finger-sized; QA M-5). Phase 25b: the zoom factor
// scales the fitted distance (0.6×–1.6×); the free-area shift is untouched by zooming.
import {
  Box3,
  Color,
  DirectionalLight,
  Fog,
  HemisphereLight,
  PerspectiveCamera,
  Scene,
  Vector3,
} from 'three';
import { SKY_HORIZON_COLOR } from '../../config/world-constants';
import { WORLD_LIGHTING } from '../../world/world-lighting-tuning';
import { clampZoomFactor } from '../shared/level-zoom';

const FOV = 40;
const ELEVATION = (54 * Math.PI) / 180;
/** Phones (portrait or short landscape) look down more steeply: rows as far apart as cells. */
const STEEP_ELEVATION = (70 * Math.PI) / 180;
/** Gap kept between the framed plot and the canvas edges or the HUD (CSS px). */
const EDGE_PX = 12;
/** Room under the plot's front edge for the equation label hanging below it (CSS px). */
const LABEL_PX = 56;
/** Where the fog begins and where it is all there is, seen from a camera that stands near. */
const FOG = { near: 40, far: 90 };

/** Canvas size and the CSS px the HUD covers on each side (measured from the DOM). */
export interface FieldViewport {
  width: number;
  height: number;
  top: number;
  bottom: number;
  right: number;
}

export interface FieldStage {
  readonly scene: Scene;
  readonly camera: PerspectiveCamera;
  /**
   * Frames `box` as large as the free canvas allows. A plot (`plot`) keeps room below it for its
   * equation label and is seen more steeply on phones; the celebration's meadow is not.
   */
  fit(view: FieldViewport, box: Box3, plot: boolean): void;
  /** Current zoom factor (1 = the fitted distance). */
  readonly zoomFactor: number;
  /** Scales the fitted distance, clamped to 0.6×–1.6× (re-frames with the last fit). */
  setZoomFactor(factor: number): void;
  /** Back to the fitted distance. */
  resetZoom(): void;
  /** Frees the sun's shadow map (a render target the scene disposer never reaches; QA M-3). */
  dispose(): void;
}

/** A plot's bounding box: cells, row stakes + basket on the left/front, flowers up to ~1 u. */
export const plotBox = (x: number, z: number): Box3 =>
  new Box3(new Vector3(-x - 1.2, 0, -z - 0.4), new Vector3(x + 0.4, 1, z + 1.3));

export function createFieldStage(lowPower: boolean): FieldStage {
  const scene = new Scene();
  scene.background = new Color(SKY_HORIZON_COLOR);
  const fog = new Fog(SKY_HORIZON_COLOR, FOG.near, FOG.far);
  scene.fog = fog;
  scene.add(
    new HemisphereLight(
      WORLD_LIGHTING.hemisphereSky,
      WORLD_LIGHTING.hemisphereGround,
      WORLD_LIGHTING.hemisphereIntensity,
    ),
  );
  const sun = new DirectionalLight(WORLD_LIGHTING.sunColor, WORLD_LIGHTING.sunIntensity);
  sun.position.set(-10, 18, 9);
  sun.castShadow = true;
  const size = lowPower ? 512 : 1024;
  sun.shadow.mapSize.set(size, size);
  sun.shadow.normalBias = 0.045;
  sun.shadow.bias = -0.0003;
  sun.shadow.radius = WORLD_LIGHTING.shadowRadius;
  Object.assign(sun.shadow.camera, {
    left: -17,
    right: 17,
    top: 17,
    bottom: -17,
    near: 1,
    far: 60,
  });
  sun.shadow.camera.updateProjectionMatrix();
  scene.add(sun, sun.target);
  const camera = new PerspectiveCamera(FOV, 1, 0.5, 260);
  const corner = new Vector3();
  let zoomFactorValue = 1;
  /** Last fit, so setZoomFactor can re-frame without a new plot or phase. */
  let lastFit: { view: FieldViewport; box: Box3; plot: boolean } | undefined;

  let elevation = ELEVATION;
  const place = (target: Vector3, distance: number) => {
    camera.position.set(
      target.x,
      target.y + Math.sin(elevation) * distance,
      target.z + Math.cos(elevation) * distance,
    );
    camera.lookAt(target);
    camera.updateMatrixWorld();
  };

  return {
    scene,
    camera,
    get zoomFactor(): number {
      return zoomFactorValue;
    },
    setZoomFactor(factor: number): void {
      const next = clampZoomFactor(factor);
      if (next === zoomFactorValue) return;
      zoomFactorValue = next;
      if (lastFit) this.fit(lastFit.view, lastFit.box, lastFit.plot);
    },
    resetZoom(): void {
      this.setZoomFactor(1);
    },
    fit(view, box, plot) {
      const { width, height } = view;
      if (width <= 0 || height <= 0) return;
      lastFit = { view, box, plot };
      const panelTop = height - view.bottom - EDGE_PX;
      const share = (part: number) => view.top + height * part;
      const top = view.top + EDGE_PX;
      // The equation label under the plot keeps its room above the panel, and the plot takes
      // what is left: a tall panel (a hint open, the round solved) makes the plot smaller,
      // never slides the label under the panel or out of sight. Only where that would leave
      // the plot next to nothing does it take a quarter of the height whatever the panel
      // leaves, so that there is a plot at all.
      const labelRoom = panelTop - LABEL_PX;
      const bottom = plot
        ? labelRoom - top >= 72
          ? labelRoom
          : Math.max(labelRoom, Math.min(share(0.25), Math.max(panelTop, share(0.12))))
        : Math.max(panelTop, share(0.25));
      const free = {
        left: EDGE_PX,
        right: Math.max(width - view.right - EDGE_PX, width * 0.4),
        top,
        bottom,
      };
      camera.aspect = width / height;
      const phone = width <= height * 1.05 || height < 500;
      elevation = plot && phone ? STEEP_ELEVATION : ELEVATION;
      const centerX = (free.left + free.right) / 2;
      const centerY = (free.top + free.bottom) / 2;
      camera.setViewOffset(width, height, width / 2 - centerX, height / 2 - centerY, width, height);
      camera.updateProjectionMatrix();
      const target = box.getCenter(new Vector3());
      const fits = (distance: number): boolean => {
        place(target, distance);
        for (let i = 0; i < 8; i++) {
          corner.set(
            i & 1 ? box.max.x : box.min.x,
            i & 2 ? box.max.y : box.min.y,
            i & 4 ? box.max.z : box.min.z,
          );
          const p = corner.project(camera);
          const x = ((p.x + 1) / 2) * width;
          const y = ((1 - p.y) / 2) * height;
          if (x < free.left || x > free.right || y < free.top || y > free.bottom) return false;
        }
        return true;
      };
      // Closest camera that still shows the whole box (the fit only loosens with distance).
      let near = 4;
      let far = 120;
      for (let i = 0; i < 28; i++) {
        const mid = (near + far) / 2;
        if (fits(mid)) far = mid;
        else near = mid;
      }
      let away = far * zoomFactorValue;
      place(target, away);
      // The label hangs under the middle of the front edge, which perspective draws lower
      // than the box's corners the fit checks: on a phone with a tall panel it still slid
      // under it, or out of sight. The camera steps back until the label ends above the
      // panel; the rows compress towards the middle, so none goes under the guide card.
      if (plot && width <= 700 && view.bottom > 0 && labelRoom - top >= 40) {
        const labelEnds = (distance: number): number => {
          place(target, distance);
          const front = new Vector3(0, 0.2, box.max.z - 0.4).project(camera);
          return ((1 - front.y) / 2) * height + 50;
        };
        if (labelEnds(away) > panelTop) {
          let near = away;
          let back = away * 3;
          for (let i = 0; i < 24; i++) {
            const mid = (near + back) / 2;
            if (labelEnds(mid) <= panelTop) back = mid;
            else near = mid;
          }
          away = back;
          place(target, away);
        }
      }
      // On a small phone the camera goes far away to get the whole plot between the cards. The
      // fog steps back with it, or the plot would lie in it.
      fog.near = Math.max(FOG.near, away + 10);
      fog.far = Math.max(FOG.far, away + 60);
    },
    dispose: () => sun.shadow.dispose(),
  };
}
