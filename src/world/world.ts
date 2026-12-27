// The 3D world: the scene state and build live in WorldSceneState; this class wires the built
// scene to its canvas (context loss, resize, pointer input), runs the frame loop and exposes
// the public API the UI and the parity harness rely on. Behaviour lives in the composed
// modules (controller, camera rig, input, ambient animation).
import type { Mesh, Vector3 } from 'three';
import { attachContextLossHandler } from '../core/context-loss-handler';
import { watchPageShownAgain } from '../core/page-shown-again';
import type { Avatar } from '../save/save-types';
import { showBridgeSegments } from './bridge-segments';
import { bridgeWaypoints } from './bridge-waypoints';
import { spawnSparkBurst } from './burst-sparks';
import {
  clampZoom,
  DEFAULT_DISTANCE,
  DEFAULT_PITCH,
  DEFAULT_YAW,
  snapCameraRig,
} from './camera-rig';
import { crossBridgeWalk } from './cross-bridge-walk';
import { tryJump } from './player-controller';
import { swapPlayerModel } from './player-model-swap';
import { WorldFrameLoop } from './world-frame-loop';
import { attachWorldInput, groundPointAt } from './world-input';
import { type Interactable, InteractableRegistry } from './world-interactables';
import type { ProjectedPoint, WorldPublicApi } from './world-public-api';
import { WorldSceneState } from './world-scene-state';
import { projectToCanvas } from './world-screen-projection';
import { WorldSuspension } from './world-suspension';
export class World extends WorldSceneState implements WorldPublicApi {
  private readonly interactables = new InteractableRegistry();
  private readonly suspension = new WorldSuspension();
  private readonly loop = new WorldFrameLoop(this, this.redraw);
  private readonly detachContextLoss: () => void;
  private readonly stopPageWatch: () => void;
  private readonly observer: ResizeObserver;
  constructor(canvas: HTMLCanvasElement) {
    super(canvas);
    const container = canvas.parentElement;
    if (!container) throw new Error('World canvas must be attached to a container element');
    this.detachContextLoss = attachContextLossHandler(canvas, {
      // Rendering is a no-op while the context is lost; the loop keeps ticking.
      onLost: () => undefined,
      // The drawing buffer is blank after a restore, so draw one fresh frame.
      onRestored: () => this.redraw.request(),
    });
    this.stopPageWatch = watchPageShownAgain(() => this.redraw.request());
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(container);
    this.resize();
    attachWorldInput(canvas, this);
    this.loop.start();
  }

  /** Left and right leg of the player model (walk cycle). */
  get legs(): readonly Mesh[] {
    return this.playerParts.legs;
  }

  get heading(): number {
    return this.yaw;
  }

  setAvatar(avatar: Avatar): void {
    this.playerParts = swapPlayerModel(this, this.player, this.playerParts, avatar);
    this.redraw.request();
  }

  setBridge(segments: number, animate = false): void {
    this.bridgeCount = segments;
    showBridgeSegments(this.bridge, segments, animate, (at) => this.burst(at));
    this.redraw.request();
  }

  resize(): void {
    const { clientWidth: width, clientHeight: height } = this.canvas;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    // Resizing clears the drawing buffer, so draw one fresh frame (also covers
    // rotate and the resume-after-suspend path, which resizes too).
    this.redraw.request();
  }

  jump(): void {
    if (this.active && !this.paused && !this.suspended && tryJump(this)) {
      this.onJump?.();
    }
  }

  zoom(delta: number): void {
    this.distance = clampZoom(this.distance + delta);
  }

  clearInput(): void {
    this.keys.clear();
    this.joystick = { x: 0, y: 0 };
    this.destination = this.waypoints = this.detour = this.walkProgress = undefined;
  }

  snapCamera(): void {
    snapCameraRig(this);
  }

  resetCamera(): void {
    this.yaw = DEFAULT_YAW;
    this.pitch = DEFAULT_PITCH;
    this.distance = DEFAULT_DISTANCE;
  }

  /** Tap on the ground: talk to VLM when tapping him from up close, otherwise walk there. */
  moveToScreen(clientX: number, clientY: number): void {
    const point = groundPointAt(this.canvas, this.camera, clientX, clientY);
    if (!point) return;
    if (point.distanceTo(this.milo.position) < 2.8 && this.nearMilo()) {
      this.onSceneClick?.(true);
      return;
    }
    const waypoints = bridgeWaypoints(this.player.position, point, this.bridgeCount);
    this.detour = this.walkProgress = undefined;
    if (waypoints) {
      this.destination = waypoints[0];
      this.waypoints = waypoints.slice(1);
    } else {
      this.destination = point;
      this.waypoints = undefined;
    }
  }

  /** The "Qua cầu" button: walks across the finished bridge to the far bank. */
  crossBridge(): void {
    crossBridgeWalk(this);
  }

  nearMilo(): boolean {
    const { position } = this.player;
    return Math.hypot(position.x - this.milo.position.x, position.z - this.milo.position.z) < 3.1;
  }

  burst(at: Vector3): void {
    spawnSparkBurst(this, this.sparks, at);
  }

  project(point: Vector3): ProjectedPoint {
    return projectToCanvas(this.camera, this.canvas, point);
  }

  registerInteractable(item: Interactable): () => void {
    return this.interactables.register(item);
  }

  nearestInteractable(): Interactable | undefined {
    return this.interactables.nearest(this.player.position.x, this.player.position.z);
  }

  /** A level owns the renderer: no frame loop, world input ignored. */
  get suspended(): boolean {
    return this.suspension.active;
  }

  /** Stops the frame loop (no render, input ignored) while a level owns the renderer. */
  suspend(): void {
    if (this.suspension.suspend(this)) this.loop.stop();
  }

  /** Restarts the loop after `suspend()` (pause state as before; first frame dt 0). */
  resume(): void {
    if (!this.suspension.resume(this)) return;
    this.resize();
    this.loop.start();
  }

  dispose(): void {
    this.loop.stop();
    this.observer.disconnect();
    this.detachContextLoss();
    this.stopPageWatch();
    this.timer.dispose();
    this.renderer.dispose();
  }
}
