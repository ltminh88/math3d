// Public surface of the 3D world: what the UI drives and reads, plus the fields the parity
// harness inspects through `window.__parity` (scene, camera, renderer, player, lowPower).
import type { Object3D, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from 'three';
import type { Avatar } from '../save/save-types';
import type { JoystickVector } from './player-controller';
import type { ObstacleCircle } from './world-build-context';
import type { Interactable } from './world-interactables';

/** Screen projection of a world point (canvas CSS pixels). */
export interface ProjectedPoint {
  x: number;
  y: number;
  /** In front of the camera and within 80 px of the canvas. */
  visible: boolean;
  /** Camera-to-point distance in world units. */
  distance: number;
}

export interface WorldPublicApi {
  /** Playing (true) or title-screen idle orbit (false). */
  active: boolean;
  /** Freezes movement and pointer input (dialogs, map). */
  paused: boolean;
  pausedForHook: boolean;
  /** A page (the English home) lies over the title screen: the village is drawn less often. */
  behindPage: boolean;
  /** Behind that page the village is one still picture, drawn again only when one is owed. */
  stillBehindPage: boolean;
  /** Ask the frame loop for one fresh frame (while paused the loop skips its render). */
  requestRedraw(): void;
  /** Lower-cased `KeyboardEvent.key` values currently held. */
  readonly keys: Set<string>;
  joystick: JoystickVector;
  readonly scene: Scene;
  readonly camera: PerspectiveCamera;
  readonly renderer: WebGLRenderer;
  readonly lowPower: boolean;
  readonly player: Object3D;
  /** True this frame when a key/joystick push into the river cannot move the player. */
  readonly riverStuck: boolean;
  /** Collision circles; content added after the build (level gates) never re-runs the scatter. */
  readonly obstacles: ObstacleCircle[];
  readonly milo: Object3D;
  /** Camera yaw in radians. */
  readonly heading: number;
  /** Every frame: near VLM, on the east bank past the bridge, frames per second. */
  onFrame: ((nearMilo: boolean, crossedBridge: boolean, fps: number) => void) | undefined;
  onJump: (() => void) | undefined;
  /** Tap on VLM while standing next to him (always called with `true`). */
  onSceneClick: ((nearMilo: boolean) => void) | undefined;
  setAvatar(avatar: Avatar): void;
  setBridge(segments: number, animate?: boolean): void;
  resetCamera(): void;
  /** Ends the camera glide at once: test builds, and when the game opens in a remembered area. */
  snapCamera(): void;
  zoom(delta: number): void;
  jump(): void;
  clearInput(): void;
  moveToScreen(clientX: number, clientY: number): void;
  /** The "Qua cầu" button: walks across the finished bridge to the far bank. */
  crossBridge(): void;
  nearMilo(): boolean;
  project(point: Vector3): ProjectedPoint;
  burst(at: Vector3): void;
  /**
   * Adds something the player can interact with (VLM, level gates, phase 19 shop stall); the
   * nearest one in reach drives the interact button and the E key. Returns the unregister.
   */
  registerInteractable(item: Interactable): () => void;
  nearestInteractable(): Interactable | undefined;
  /** A level owns the renderer, or owned it last: the canvas shows the level's picture. */
  readonly suspended: boolean;
  /** Stops rendering and input while a level owns the renderer (no-op when suspended). */
  suspend(): void;
  /** Restarts the world loop after `suspend()`. */
  resume(): void;
  dispose(): void;
}
