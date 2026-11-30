// Look level scene (own chunk): the Look 1 book on the shared English level
// scene — the islet diorama, camera, panel and celebration are Look's
// own; the run lifecycle (zoom, run, done card, test hook, abort) is shared.
import { ENGLISH_BOOKS } from '../../english/english-books';
import type { EnglishLevelStrings } from '../shared/english-level-scene';
import { createEnglishLevelScene } from '../shared/english-level-scene';
import { LookCamera } from './look-camera';
import { showLookCelebration } from './look-celebration';
import { buildLookDiorama } from './look-diorama-builder';
import { LookPanel } from './look-panel';
import { lookStarsForResult } from './look-result';
import type { LookStrings } from './look-strings';
import { lookStrings } from './look-strings';
import { installLookTestHook } from './look-test-hook';
import './look-level.css';

/** Look strings: the shared scene's lines plus the panel's own `cs`. */
interface LookSceneStrings extends EnglishLevelStrings {
  readonly cs: LookStrings;
}

const lookModule = createEnglishLevelScene<LookSceneStrings>({
  book: ENGLISH_BOOKS.look,
  sceneName: 'look',
  buildDiorama: buildLookDiorama,
  createView: () => new LookCamera(),
  strings: (defineStrings) => {
    const cs = lookStrings(defineStrings);
    return {
      cs,
      intro: (rounds) => cs('intro', { count: rounds }),
      zoomIn: cs('zoomIn'),
      zoomOut: cs('zoomOut'),
      stageLine: (n, m, stars) => cs('stageLine', { n, m, stars }),
    };
  },
  createPanel: (ui, strings) => new LookPanel(ui, strings.cs),
  starsForResult: lookStarsForResult,
  showCelebration: (root, strings, run, stars, onBack, bonus, stageLine) =>
    showLookCelebration(root, strings.cs, run, stars, onBack, bonus, stageLine),
  installTestHook: installLookTestHook,
});

export default lookModule;
export const { start } = lookModule;
