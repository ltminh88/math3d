// The pieces a book level hands the shared English level scene: its
// camera view, the HUD panel framing the run, the strings the scene
// itself reads, what the test hook reads, and the kit tying them
// together. The lifecycle that drives them stays in
// english-level-scene.ts, which re-exports these types for callers.

import type { Camera, Scene } from 'three';
import type { EnglishBook } from '../../english/english-books';
import type { EnglishItemKind } from '../../english/english-types';
import type { EnglishRunResult } from '../../ui/english/english-run';
import type { LevelPlayerState, LevelPlayerWalk } from './level-player';
import type { LevelContext } from './level-types';

/** The level's camera/view: the shared scene only drives it, never builds it. */
export interface EnglishLevelView {
  readonly camera: Camera;
  setArea(area: {
    width: number;
    height: number;
    coverRight: number;
    coverBottom: number;
    coverTop?: number;
  }): void;
  setZoomFactor(factor: number): void;
  update(): void;
}

/** The HUD panel framing the run (stage title + the run's own DOM). */
export interface EnglishLevelPanel {
  readonly panel: HTMLElement;
  readonly runRoot: HTMLElement;
  showStage(stage: number, name: string, total: number): void;
  say(text: string): void;
  /** A new round is showing (0-based round, item kind), when the panel cares. */
  onRound?(round: number, kind: EnglishItemKind): void;
  /** Set by the scene: the panel calls it when its own height changes. */
  layoutChanged?: (() => void) | null;
  destroy(): void;
}

/** The strings the shared scene itself reads (intro, zoom labels, stage line).
 * `intro` takes the run's round count: stages 1–8 have 8 rounds, appended
 * stages 10, so the "Đủ … câu" line must say the true count. */
export interface EnglishLevelStrings {
  readonly intro: (rounds: number) => string;
  readonly zoomIn: string;
  readonly zoomOut: string;
  stageLine(stage: number, stages: number, stars: number): string;
}

/** What the test hook reads (the level's own hook shapes it for `window`). */
export interface EnglishLevelTestState {
  readonly stage: number;
  readonly total: number;
  readonly done: boolean;
  readonly result: EnglishRunResult | null;
  readonly stars: number;
  /** The walking child, when the level stands one in its scene. */
  readonly player: LevelPlayerState | null;
}

export interface EnglishLevelKit<S extends EnglishLevelStrings = EnglishLevelStrings> {
  readonly book: EnglishBook;
  /** Scene name (`scene.name`). */
  readonly sceneName: string;
  readonly buildDiorama: (scene: Scene) => void;
  readonly createView: () => EnglishLevelView;
  readonly strings: (defineStrings: LevelContext['defineStrings']) => S;
  readonly createPanel: (ui: HTMLElement, strings: S) => EnglishLevelPanel;
  readonly starsForResult: (run: EnglishRunResult) => number;
  readonly showCelebration: (
    root: HTMLElement,
    strings: S,
    run: EnglishRunResult,
    stars: number,
    onBack: () => void,
    bonus: { xp: number; coins: number } | null,
    stageLine: string,
  ) => void;
  /** The child walks this path as the run is played (absent: no child). */
  readonly playerWalk?: LevelPlayerWalk;
  /**
   * Phone portrait: the asking panel's top edge in px, leaving an island
   * band above it. The camera frames into that band (below the top bar)
   * for the whole run, tall rounds included, so the islet never jumps.
   */
  readonly band?: {
    readonly top: number;
    /** Shortest viewport height (px) the band exists at; below it the
     * panel covers the scene for the whole run instead of jumping. */
    readonly minHeight: number;
  };
  /** Test-mode hook installer (receives the live state reader, returns dispose). */
  readonly installTestHook?: (read: () => EnglishLevelTestState) => () => void;
}
