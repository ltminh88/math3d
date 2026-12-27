// The world scene state and its one-time build: every field the composed modules (builders,
// controller, camera rig, frame loop) take the world as, the renderer, lights and sky, the
// built scene, and the pause / redraw flag the loop renders by. `World` (world.ts) extends
// this with the canvas wiring, the frame loop and the public API.
import {
  type DirectionalLight,
  Group,
  type Mesh,
  type MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  Timer,
  Vector3,
  type WebGLRenderer,
} from 'three';
import type { Spark } from './burst-sparks';
import { DEFAULT_DISTANCE, DEFAULT_PITCH, DEFAULT_YAW } from './camera-rig';
import type { JoystickVector } from './player-controller';
import type { PlayerModelParts } from './player-model-swap';
import { RedrawFlag } from './redraw-flag';
import type { WalkProgress } from './river-detour';
import { createSkyDome } from './sky-dome';
import type { Floater, ObstacleCircle } from './world-build-context';
import { buildWorldScene } from './world-build-pipeline';
import { addWorldLights, createWorldRenderer } from './world-renderer-setup';
export class WorldSceneState {
  readonly canvas: HTMLCanvasElement;
  readonly renderer: WebGLRenderer;
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(48, 1, 0.5, 1600);
  readonly player = new Group();
  readonly milo = new Group();
  readonly bridge = new Group();
  readonly keys = new Set<string>();
  // Public only so the composed modules can take the world as their state (UI: WorldPublicApi).
  readonly materials = new Map<number, MeshStandardMaterial>();
  readonly obstacles: ObstacleCircle[] = [];
  readonly sparks: Spark[] = [];
  readonly floaters: Floater[] = [];
  readonly clouds: Group[] = [];
  readonly ripples: Mesh[] = [];
  readonly windmill = new Group();
  readonly sun: DirectionalLight;
  readonly sky: Mesh;
  // r183: Clock is deprecated; Timer needs update() each frame (see animate).
  readonly timer = new Timer();
  readonly target = new Vector3(8, 0, 0);
  readonly wanted = new Vector3();
  destination: Vector3 | undefined;
  /** Queued tap-to-move stops after `destination`; `detour` steers around a circle. */
  waypoints: Vector3[] | undefined = undefined;
  detour: Vector3 | undefined = undefined;
  walkProgress: WalkProgress | undefined = undefined;
  /** True this frame when a key/joystick push into the river cannot move the player. */
  riverStuck = false;
  jumpVelocity = 0;
  yaw = DEFAULT_YAW;
  pitch = DEFAULT_PITCH;
  distance = DEFAULT_DISTANCE;
  viewPitch = 0.85;
  viewDistance = 130;
  shadowSize = 0;
  viewShift = 0;
  bridgeCount = 0;
  time = 0;
  readonly lowPower: boolean;
  active = false;
  private _paused = false;
  /** Paused by the test hook's full-screen run, not by a dialog or the map. */
  pausedForHook = false;
  behindPage = false;
  stillBehindPage = false;
  joystick: JoystickVector = { x: 0, y: 0 };
  onFrame: ((nearMilo: boolean, crossedBridge: boolean, fps: number) => void) | undefined;
  onJump: (() => void) | undefined;
  onSceneClick: ((nearMilo: boolean) => void) | undefined;
  protected playerParts: PlayerModelParts;
  protected readonly redraw = new RedrawFlag();
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const { renderer, lowPower } = createWorldRenderer(canvas);
    this.renderer = renderer;
    this.lowPower = lowPower;
    this.sun = addWorldLights(this.scene, lowPower);
    this.sky = createSkyDome();
    this.scene.add(this.sky);
    this.playerParts = buildWorldScene(this);
  }

  /** Freezes movement and pointer input (dialogs, map). Entering pause asks for one fresh
    frame: the pause transition itself may have changed what is shown. */
  get paused(): boolean {
    return this._paused;
  }

  set paused(value: boolean) {
    if (value && !this._paused) this.redraw.request();
    this._paused = value;
  }

  /** Ask the frame loop for one fresh frame (used while paused: parity capture, scene edits). */
  requestRedraw(): void {
    this.redraw.request();
  }
}
