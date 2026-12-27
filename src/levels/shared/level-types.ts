// Contract between the level host and level modules (phases 14 field, 15 forest). A level folder
// `src/levels/<id>/index.ts` default-exports a LevelDefinition; its `load()` dynamic-imports the
// scene code, so each level is its own chunk and the main bundle only carries the definitions.
import type { Camera, Scene, WebGLRenderer } from 'three';
import type { SynthAudio } from '../../audio/synth-audio';
import type { AnyRegionId } from '../../config/expansion-regions';
import type { GateRequirement, LevelGate } from '../../config/level-gate-config';
import type { InteractionController } from '../../core/input/interaction-controller';
import type { SceneDisposer } from '../../core/scene-disposer';
import type { defineStrings } from '../../i18n/i18n';
import type { FactKey } from '../../learning/fact-key';
import type { LastRun } from '../../learning/last-run-items';
import type { FactStat } from '../../learning/learning-types';
import type { Rng } from '../../learning/seeded-rng';
import type { QuestionOutcome } from '../../learning/session-recorder';
import type { Avatar } from '../../save/save-types';
import type { StageLevels } from './level-stages';

export type { GateRequirement as LevelRequirement } from '../../config/level-gate-config';

export interface LevelDefinition {
  /** Folder name under `src/levels/` and the store's `LevelProgress.levelId`. */
  readonly id: LevelGate['levelId'];
  readonly regionId: AnyRegionId;
  /** Multiplication tables the level drills (fluency order is applied by the planner). */
  readonly tables: readonly number[];
  /** Rounds per run. */
  readonly rounds: number;
  /** Stages inside the level (phase 01: every level has 1; phases 03–10 raise it). */
  readonly stages: number;
  /** Stars needed to open the stage after a legacy stage (expansion Phase 0:
   * the two English books need 2 stars on appended stages; default 1). */
  readonly unlockStars?: number;
  /** Stages that keep the old 1-star gate (expansion Phase 0: stages 1–8 of the
   * English books; default = stages, i.e. every stage is legacy). */
  readonly legacyStages?: number;
  /** Opens a starless stage from saved progress, replacing the sequential gate. */
  readonly stagePrereq?: (stage: number, levels: StageLevels) => boolean;
  /** What a locked stage needs, for the map row and the gate toast (with `stagePrereq`). */
  readonly stageLockedHint?: (stage: number) => string;
  /** Must equal the gate's requirement in `LEVEL_GATES` (checked at registration). */
  readonly requires: GateRequirement;
  /** Loads the scene code (keep it a dynamic `import()` so the level stays code-split). */
  load(): Promise<LevelModule>;
}

/** What the host runs: a level behind a gate of the map, or one opened from a child's own page. */
export type PlayableLevel = Omit<LevelDefinition, 'id' | 'regionId' | 'requires'> & {
  readonly id: string;
};

/** What a level reports when it ends. Answers are recorded as they happen (`learning.record`). */
export interface LevelResult {
  /** All rounds played: the level counts as completed (stars, completedAt, one-time bonus). */
  completed: boolean;
}

/** Learning services bound to this run (planner pool, Leitner stats, session recorder). */
export interface LevelLearning {
  /** Committed fact stats of the active profile (read-only). */
  stats(): Readonly<Record<FactKey, FactStat>>;
  /** Session number this run is recorded under. */
  readonly sessionNo: number;
  /** Seed of this run's item plan; absent = `sessionNo`. */
  readonly runSeed?: number;
  /** Plans the facts for this run from `pool` over the level's tables. */
  planSession(pool: readonly FactKey[], length?: number): FactKey[];
  /** Records one finished question; XP/coins follow `src/learning/scoring.ts`. */
  record(outcome: QuestionOutcome): void;
  /** Random source for the run (seeded in parity builds through Math.random). */
  readonly rng: Rng;
  /** The stage's previous run, drawn around, and this run's record of the items it shows;
   * absent: nothing is avoided or kept. */
  readonly lastRun?: LastRun;
}

/** Who is playing: the profile's model and the outfit items it has on,
 * so a level can stand the child in its scene. The host always fills it;
 * absent in hand-built test contexts. */
export interface LevelPlayerProfile {
  readonly avatar: Avatar;
  readonly wornItemIds: readonly string[];
}

/** Input helpers on the shared canvas; everything created here is disposed on exit. */
export interface LevelInput {
  /** Drag + tap-select + keyboard facade for `camera` (WCAG 2.5.7 alternatives built in). */
  createInteraction(camera: Camera): InteractionController;
}

export interface LevelContext {
  readonly definition: PlayableLevel;
  /** Stage of this run (1-based): the next uncompleted stage when the run opened. */
  readonly stage: number;
  /**
   * The world's renderer (one WebGL context); the host renders `session.scene` with it. Leave its
   * global state alone (clear colour, tone mapping, exposure, shadowMap, pixel ratio, autoClear,
   * render target, viewport): set a look through the scene (`scene.background`, lights) instead.
   * If a level must change it, it restores it in `dispose()`; the host also restores a snapshot.
   */
  readonly renderer: WebGLRenderer;
  readonly canvas: HTMLCanvasElement;
  /**
   * Overlay root for the level's DOM (HUD, number pad, its own dialogs); removed on exit. It has
   * focus when `start` runs. Do not use `src/ui/dialog.ts` (`openDialog`) inside a level: the
   * shared dialog stays closed while a level runs and belongs to the world.
   */
  readonly ui: HTMLElement;
  readonly audio: SynthAudio;
  readonly learning: LevelLearning;
  readonly input: LevelInput;
  readonly defineStrings: typeof defineStrings;
  /** Polite screen-reader announcement. */
  announce(message: string): void;
  /**
   * Tracks objects, listeners and cleanups; flushed after `session.dispose()`. Listen for keys on
   * `document` with `{ signal: ctx.disposer.signal }`: the world's own `document` handler runs
   * first and ignores keys while the level runs. A handler on an element (`ctx.ui`, a button)
   * runs before it, so a key that ends the level there reaches the world after resume (E would
   * re-enter the gate) unless it calls `event.stopPropagation()`.
   */
  readonly disposer: SceneDisposer;
  readonly reducedMotion: boolean;
  readonly player?: LevelPlayerProfile;
  /**
   * Read-only: this run plays stage 1 and the store had no completion of this level when it
   * opened, so a run that ends completed with a star earns the one-time bonus
   * (`LEVEL_COMPLETE_BONUS`) for the celebration to show. The host still decides the bonus
   * against the store at commit time.
   */
  readonly firstCompletion: boolean;
  /**
   * Every round is played and the celebration comes up: the stage counts as completed from now on,
   * however the child leaves it. Absent in hand-built test contexts.
   */
  finished?(): void;
  /** Ends the run: stops the loop, disposes the scene, commits the result, resumes the world. */
  exit(result: LevelResult): void;
}

/** A running level. The host owns the loop: `update` then `renderer.render(scene, camera)`. */
export interface LevelSession {
  readonly scene: Scene;
  readonly camera: Camera;
  /** Seconds since the previous frame (clamped) and since the run started. */
  update(dt: number, time: number): void;
  /**
   * Whether drawing the scene this frame is worth it. Absent or true: the
   * host renders every frame. False: the host still updates every frame
   * but skips the draw (a question panel covers the scene), drawing one
   * frame whenever a redraw is owed (resize, context restored, returning
   * to the tab) and resuming as soon as this returns true again.
   */
  wantsRender?(): boolean;
  /** Canvas size changed (CSS pixels); the renderer is already resized. */
  resize?(width: number, height: number): void;
  /** Level-specific teardown; the host then disposes `scene` and the context's disposer. */
  dispose?(): void;
}

export interface LevelModule {
  start(ctx: LevelContext): LevelSession | Promise<LevelSession>;
}
