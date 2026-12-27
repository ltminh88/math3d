// The world frame loop and the per-frame ambient animation it runs after the camera is
// placed: windmill, dropping bridge planks, drifting clouds, bobbing floaters, VLM's beacon,
// sparks and river ripples (in this order).
import type { Group, Mesh, Object3D, Scene, Timer, WebGLRenderer } from 'three';
import { createTouchFrameGate, type TouchFrameGate } from '../core/touch-frame-gate';
import { BackdropFrames } from './backdrop-frames';
import { type Spark, updateSparks } from './burst-sparks';
import { type CameraRigState, updateCameraRig } from './camera-rig';
import { createFirstFrameGate, type FirstFrameGate } from './first-frame-gate';
import { type PlayerControlState, stepPlayer } from './player-controller';
import type { RedrawFlag } from './redraw-flag';
import type { Floater } from './world-build-context';
import { type SunShadowState, updateSunShadow } from './world-renderer-setup';

/** Largest simulated step: long frames (tab switch, hitch) never jump the simulation. */
export const MAX_FRAME_DELTA = 0.05;

export interface AmbientAnimationState {
  readonly scene: Scene;
  readonly windmill: Group;
  readonly bridge: Group;
  readonly milo: Object3D;
  readonly clouds: readonly Group[];
  readonly floaters: readonly Floater[];
  readonly ripples: readonly Mesh[];
  readonly sparks: Spark[];
  /** Seconds since start (already advanced for this frame). */
  readonly time: number;
}

export function animateAmbient(state: AmbientAnimationState, dt: number): void {
  const { time } = state;
  state.windmill.rotation.z -= dt * 0.25;
  for (const segment of state.bridge.children) {
    segment.position.y = Math.max(0, segment.position.y - dt * 5);
  }
  state.clouds.forEach((cloud, index) => {
    cloud.position.x += dt * 0.35;
    if (cloud.position.x > 210) {
      cloud.position.x = -190;
    }
    cloud.position.y += Math.sin(time * 0.2 + index) * 0.002;
  });
  for (const floater of state.floaters) {
    floater.object.position.y = floater.baseY + Math.sin(time * floater.speed) * 0.25;
    floater.object.rotation.y += dt * floater.spin;
  }
  for (const child of state.milo.children) {
    if (child.userData.beacon) {
      child.position.y = 3 + Math.sin(time * 2) * 0.15;
    }
  }
  updateSparks(state.scene, state.sparks, dt);
  for (const ripple of state.ripples) {
    ripple.position.z += dt * 0.25;
    if (ripple.position.z > 43) {
      ripple.position.z = -43;
    }
  }
}

/** World fields one frame reads and writes (the world object itself satisfies this). */
export type WorldFrameState = PlayerControlState &
  CameraRigState &
  SunShadowState &
  AmbientAnimationState & {
    readonly sky: Object3D;
    readonly renderer: WebGLRenderer;
    readonly timer: Timer;
    readonly paused: boolean;
    readonly pausedForHook: boolean;
    readonly behindPage: boolean;
    readonly stillBehindPage: boolean;
    time: number;
    onFrame: ((nearMilo: boolean, crossedBridge: boolean, fps: number) => void) | undefined;
    nearMilo(): boolean;
  };

/**
 * True while a reward effect is still playing: a bridge segment still falling
 * (its group sits above y=0 until the loop lowers it) or sparks still alive.
 * The ambient animation (windmill, clouds, floaters, ripples, beacon) is NOT
 * an effect: it keeps moving in the simulation while paused, but nobody sees
 * it, and rendering it every frame is exactly what starved the shop dialog.
 */
function rewardEffectsActive(state: Pick<WorldFrameState, 'sparks' | 'bridge'>): boolean {
  if (state.sparks.length > 0) return true;
  return state.bridge.children.some((segment) => segment.position.y > 0);
}

/** Whether this frame draws: always while unpaused; while paused only for a
 * redraw owed, a reward effect, or — under the test hook's pause, never a
 * dialog's — a finger down or just lifted. */
export function shouldRenderWorldFrame(
  state: Pick<WorldFrameState, 'paused' | 'pausedForHook' | 'sparks' | 'bridge'>,
  redrawOwed: boolean,
  touchNeedsFrame: boolean,
): boolean {
  if (!state.paused || redrawOwed || rewardEffectsActive(state)) return true;
  return state.pausedForHook && touchNeedsFrame;
}

/** Owns the requestAnimationFrame id; the world starts it on build and resume, stops it on
 * suspend and dispose. */
export class WorldFrameLoop {
  private frame = 0;

  private firstFrame: FirstFrameGate | undefined;

  private readonly backdrop = new BackdropFrames();

  private readonly touchGate: TouchFrameGate;

  constructor(
    private readonly world: WorldFrameState,
    private readonly redraw: RedrawFlag,
    touchGate?: TouchFrameGate,
  ) {
    this.touchGate = touchGate ?? createTouchFrameGate();
  }

  start(): void {
    // Clock started on its first getDelta (delta 0); reset() keeps that: first frame dt = 0.
    this.world.timer.reset();
    this.animate();
  }

  stop(): void {
    cancelAnimationFrame(this.frame);
  }

  private readonly animate = (): void => {
    const world = this.world;
    this.frame = requestAnimationFrame(this.animate);
    world.timer.update();
    const dt = Math.min(world.timer.getDelta(), MAX_FRAME_DELTA);
    world.time += dt;
    if (world.active && !world.paused) {
      stepPlayer(world, dt);
    }
    updateCameraRig(world, dt);
    world.sky.position.copy(world.camera.position);
    updateSunShadow(world);
    animateAmbient(world, dt);
    // While a dialog or the map is open the world is paused: do not re-render the
    // scene every frame — each software-rendered frame costs seconds on weak
    // hardware, which starves the modal UI (shop-purchase.spec.ts:143 timed out
    // this way). A redraw still happens on demand through the flag: entering
    // pause, a resize, a context restore, the page seen again, a scene change
    // while paused, or a parity capture (toDataURL reads black when no render
    // happened in its task).
    // Exception: a reward effect that is still playing (a bridge segment dropping
    // in, a spark burst) keeps rendering every frame until it finishes — the
    // child watches it behind the quiz dialog, and the shop never spawns these
    // effects, so shop:143 keeps its one-frame-while-paused behaviour.
    const owed = this.redraw.take();
    const wanted = shouldRenderWorldFrame(
      world,
      owed,
      this.touchGate.needsFrame(performance.now()),
    );
    // A picture that is owed never waits for its turn behind a page.
    const behindPage = world.behindPage && !world.active;
    if (wanted && (owed || this.backdrop.due(behindPage, world.stillBehindPage))) {
      // Only the first frame waits for shaders to compile (first-frame-gate.ts);
      // the picker and play button are DOM and answer at once either way.
      this.firstFrame ??= createFirstFrameGate({
        compile: () => world.renderer.compileAsync(world.scene, world.camera),
        timeoutMs: 4000,
      });
      if (!this.firstFrame.tryDraw(() => world.renderer.render(world.scene, world.camera))) {
        // The gate ate this frame; owe it back, or a dialog opened before
        // compiling finishes leaves an empty backdrop until it closes.
        this.redraw.request();
      }
    }
    const { x, z } = world.player.position;
    world.onFrame?.(world.nearMilo(), x > 12 && Math.abs(z) < 4, 1 / Math.max(dt, 0.001));
  };
}
