// Island level scene (own chunk): the CEC book on the shared English level
// scene — the islet diorama, camera, panel and celebration are the island's
// own; the run lifecycle (zoom, run, done card, test hook, abort) is shared.
import { ENGLISH_BOOKS } from '../../english/english-books';
import type { EnglishLevelStrings } from '../shared/english-level-scene';
import { createEnglishLevelScene } from '../shared/english-level-scene';
import { ISLAND_BAND_MIN_HEIGHT } from './island-band';
import { IslandCamera } from './island-camera';
import { showIslandCelebration } from './island-celebration';
import { buildIslandDiorama } from './island-diorama-builder';
import { IslandPanel } from './island-panel';
import { islandStarsForResult } from './island-result';
import type { IslandStrings } from './island-strings';
import { islandStrings } from './island-strings';
import { installIslandTestHook } from './island-test-hook';
import { ISLAND_WALK_PATH } from './island-walk-path';
import './island-level.css';
import './island-done.css';
import './island-band.css';

/** Island strings: the shared scene's lines plus the panel's own `cs`. */
interface IslandSceneStrings extends EnglishLevelStrings {
  readonly cs: IslandStrings;
}

const islandModule = createEnglishLevelScene<IslandSceneStrings>({
  book: ENGLISH_BOOKS.cec,
  sceneName: 'island',
  buildDiorama: buildIslandDiorama,
  createView: () => new IslandCamera(),
  strings: (defineStrings) => {
    const cs = islandStrings(defineStrings);
    return {
      cs,
      intro: (rounds) => cs('intro', { count: rounds }),
      zoomIn: cs('zoomIn'),
      zoomOut: cs('zoomOut'),
      stageLine: (n, m, stars) => cs('stageLine', { n, m, stars }),
    };
  },
  createPanel: (ui, strings) => new IslandPanel(ui, strings.cs),
  starsForResult: islandStarsForResult,
  showCelebration: (root, strings, run, stars, onBack, bonus, stageLine) =>
    showIslandCelebration(root, strings.cs, run, stars, onBack, bonus, stageLine),
  // The child walks the shore as the run is played, village size, turning
  // back to the tablet at every stop.
  playerWalk: { path: ISLAND_WALK_PATH, groundY: 0.16, idleFacing: 0.12 },
  band: { top: 252, minHeight: ISLAND_BAND_MIN_HEIGHT },
  installTestHook: installIslandTestHook,
});

export default islandModule;
export const { start } = islandModule;
